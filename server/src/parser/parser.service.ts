import { Injectable, Logger, Optional } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import { JobExtractionService } from '../ai/job-extraction.service';
import {
  KeywordMatch,
  KeywordAnalysis,
  UserProfile,
  Provenance,
  BulletLibrary,
} from './types';
import { ParserEngineService } from './parser-engine.service';
import { ExtractJobResponse, ConfidenceLevel, KeywordMatch as KeywordMatchType, ExtractedField } from './dto/extract-job.dto';

interface ExtractionResult {
  value: string;
  confidence: ConfidenceLevel;
}

function sanitizeJobText(rawText: string): string {
  return rawText
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\r\n/g, '\n');
}

@Injectable()
export class ParserService {
  private readonly logger = new Logger(ParserService.name);

  constructor(
    private readonly bulletsService: BulletsService,
    private readonly parserEngineService: ParserEngineService,
    @Optional()
    private readonly jobExtractionService?: JobExtractionService,
  ) {}

  mapProfileToKeywords(profile: UserProfile): Map<string, { maxScore: number; provenance: Provenance[] }> {
    return this.parserEngineService.mapProfileToKeywords(profile);
  }

  extractKeywords(text: string): KeywordMatch[] {
    return this.parserEngineService.extractKeywords(text);
  }

  extractResponsibilities(text: string): string[] {
    return this.parserEngineService.extractResponsibilities(text);
  }

  async extractBulletKeywords(userId: string): Promise<string[]> {
    const bullets = await this.bulletsService.findAll(userId);
    const allCanonicalIds: Set<string> = new Set();

    for (const bullet of bullets) {
      const matches = this.parserEngineService.extractKeywords(bullet.text);
      for (const match of matches) {
        allCanonicalIds.add(match.canonicalId);
      }
    }

    return Array.from(allCanonicalIds);
  }

  analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis {
    return this.parserEngineService.analyzeJobDescription(jobDescription, profile, library);
  }

  /**
   * Extract structured job fields from raw job description text.
   * Sanitizes input before parsing and returns confidence levels for each field.
   */
  extractJobFields(rawText: string): ExtractJobResponse {
    // Sanitize input before any parsing (QUAL-01)
    const sanitizedText = sanitizeJobText(rawText);

    const title = this.extractTitle(sanitizedText);
    const company = this.extractCompany(sanitizedText);
    const location = this.extractLocation(sanitizedText);
    const remoteStatus = this.extractRemoteStatus(sanitizedText);

    // Keywords extracted using existing method
    const keywords: KeywordMatchType[] = this.extractKeywords(sanitizedText).map(k => ({
      keyword: k.text,
      canonicalId: k.canonicalId,
      score: 1, // Default score since original type doesn't have score
    }));

    return {
      title,
      company,
      location,
      remoteStatus,
      keywords,
    };
  }

  /**
   * Extract structured job fields with optional AI assistance.
   * When useAi is true, attempts AI extraction first, falls back quietly on any failure.
   * Keywords ALWAYS come from deterministic extraction path.
   */
  async extractJobFieldsWithAI(rawText: string, useAi: boolean): Promise<ExtractJobResponse> {
    // Sanitize first
    const sanitizedText = sanitizeJobText(rawText);

    let title: ExtractedField;
    let company: ExtractedField;
    let location: ExtractedField;
    let remoteStatus: ExtractedField;

    if (useAi && this.jobExtractionService) {
      try {
        const aiFields = await this.jobExtractionService.extractFields(sanitizedText);
        title = aiFields.title;
        company = aiFields.company;
        location = aiFields.location;
        remoteStatus = aiFields.remoteStatus;
      } catch (error) {
        // Quiet fallback - log but don't block
        this.logger.warn(`AI extraction failed, falling back to deterministic: ${error instanceof Error ? error.message : 'Unknown error'}`);
        // Fall through to deterministic extraction
        title = this.extractTitle(sanitizedText);
        company = this.extractCompany(sanitizedText);
        location = this.extractLocation(sanitizedText);
        remoteStatus = this.extractRemoteStatus(sanitizedText);
      }
    } else {
      // Deterministic only
      title = this.extractTitle(sanitizedText);
      company = this.extractCompany(sanitizedText);
      location = this.extractLocation(sanitizedText);
      remoteStatus = this.extractRemoteStatus(sanitizedText);
    }

    // Keywords ALWAYS from deterministic (per user requirement)
    const keywords: KeywordMatchType[] = this.extractKeywords(sanitizedText).map(k => ({
      keyword: k.text,
      canonicalId: k.canonicalId,
      score: 1,
    }));

    return { title, company, location, remoteStatus, keywords };
  }

  /**
   * Extract job title using multiple patterns
   */
  private extractTitle(text: string): ExtractionResult {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // Pattern 1: Look for role/position keywords - most reliable for job descriptions
    // Order matters: more specific patterns first (e.g., full-stack engineer before engineer)
    const rolePatterns = [
      /(?:senior|junior|lead|principal|staff|intern)?\s*full[-\s]?stack\s+engineer/i,
      /(?:senior|junior|lead|principal|staff|intern)?\s*software\s+engineer/i,
      /(?:senior|junior|lead|principal|staff|intern)?\s*(?:full[-\s]?stack|front[-\s]?end|back[-\s]?end|full[-\s]?stack)/i,
      /(?:senior|junior|lead|principal|staff|intern)?\s*(?:developer|designer|manager|analyst|architect|consultant|specialist|coordinator|director|vp|head|engineer|technician)\b/i,
    ];

    for (const pattern of rolePatterns) {
      const match = text.match(pattern);
      if (match) {
        return { value: match[0].trim(), confidence: 'MEDIUM' };
      }
    }

    // Pattern 2: "Job Title:" or "Position:" prefix (only at line start, not in body text)
    for (const line of lines.slice(0, 5)) {
      const titlePrefixMatch = line.match(/^(?:job\s*title|position)[\s:]+([^\n]+)/i);
      if (titlePrefixMatch && titlePrefixMatch[1]?.trim().length >= 3) {
        return { value: titlePrefixMatch[1].trim(), confidence: 'HIGH' };
      }
    }

    // Pattern 3: First non-empty line only if it's short (under 60 chars) and looks like a title
    if (lines.length > 0 && lines[0].length >= 3 && lines[0].length <= 60) {
      const firstLine = lines[0];
      // Skip lines that look like company names, locations, or dates
      if (!/^(at|remote|hybrid|onsite|from|apply|salary|description|qualification|we're|about|hiring|join|who|the|our|your|job)/i.test(firstLine)) {
        return { value: firstLine, confidence: 'MEDIUM' };
      }
    }

    // No extraction - LOW confidence returns empty string (QUAL-03)
    return { value: '', confidence: 'LOW' };
  }

  /**
   * Extract company name using multiple patterns
   */
  private extractCompany(text: string): ExtractionResult {
    // Pattern 1: "Company:" prefix
    const companyPrefixMatch = text.match(/company[\s:]+([^\n]+)/i);
    if (companyPrefixMatch && companyPrefixMatch[1]?.trim().length >= 2) {
      return { value: companyPrefixMatch[1].trim(), confidence: 'HIGH' };
    }

    // Pattern 2: "at [Company]" or "at [Company]," pattern
    const atMatch = text.match(/(?:at|from|with|join)\s+([A-Z][A-Za-z0-9\s&.,]+?)(?:\s+(?:in|at|remote|hybrid|onsite|company)|,|\.|$)/i);
    if (atMatch && atMatch[1]?.trim().length >= 2) {
      const company = atMatch[1].trim();
      // Filter out common non-company words
      if (!/^(the|this|our|your|a|an|we|us|apply|remote|hybrid|onsite|team|company)/i.test(company)) {
        return { value: company, confidence: 'MEDIUM' };
      }
    }

    // Pattern 3: Look for employer names near job title
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 1) {
      const secondLine = lines[1];
      // If second line looks like a company (2-100 chars, starts with capital)
      if (secondLine.length >= 2 && secondLine.length <= 100 && /^[A-Z]/.test(secondLine)) {
        if (!/^(remote|hybrid|onsite|location|salary|description|requirement)/i.test(secondLine)) {
          return { value: secondLine, confidence: 'MEDIUM' };
        }
      }
    }

    // No extraction - LOW confidence returns empty string (QUAL-03)
    return { value: '', confidence: 'LOW' };
  }

  /**
   * Extract location using multiple patterns
   */
  private extractLocation(text: string): ExtractionResult {
    // Only search in first 2000 chars where location is typically mentioned
    const searchText = text.slice(0, 2000);

    // Pattern 1: "Location:" prefix
    const locationPrefixMatch = searchText.match(/location[\s:]+([^\n]+)/i);
    if (locationPrefixMatch && locationPrefixMatch[1]?.trim().length >= 2) {
      return { value: locationPrefixMatch[1].trim(), confidence: 'HIGH' };
    }

    // Pattern 2: City, State format (only in first 2000 chars)
    const cityStateMatch = searchText.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*),\s*([A-Z]{2})(?:\s+\d{5})?/);
    if (cityStateMatch && cityStateMatch[1].length >= 2) {
      return { value: `${cityStateMatch[1]}, ${cityStateMatch[2]}`, confidence: 'HIGH' };
    }

    // Pattern 3: Remote/Hybrid mentions (location is "Remote" or "Hybrid")
    if (/^\s*(?:fully\s+)?remote\s*$/i.test(searchText) || searchText.includes('100% remote') || searchText.includes('fully remote')) {
      return { value: 'Remote', confidence: 'HIGH' };
    }

    // Pattern 4: Look for location near "in [City]" or "based in"
    const basedInMatch = searchText.match(/(?:based\s+in|located\s+in|located\s+at)[\s:]+([^\n,]+)/i);
    if (basedInMatch && basedInMatch[1]?.trim().length >= 2) {
      return { value: basedInMatch[1].trim(), confidence: 'MEDIUM' };
    }

    // Pattern 5: Common city names (only in first 2000 chars)
    const commonCities = /\b(San Francisco|New York|Los Angeles|Chicago|Boston|Seattle|Austin|Denver|Boulder|Portland|Atlanta|Miami|Dallas|Houston|Phoenix|Philadelphia)\b/i;
    const cityMatch = searchText.match(commonCities);
    if (cityMatch) {
      return { value: cityMatch[1], confidence: 'MEDIUM' };
    }

    // No extraction - LOW confidence returns empty string (QUAL-03)
    return { value: '', confidence: 'LOW' };
  }

  /**
   * Extract remote status (REMOTE/HYBRID/ONSITE)
   */
  private extractRemoteStatus(text: string): ExtractionResult {
    const lowerText = text.toLowerCase();

    // 100% remote, fully remote, remote only
    if (lowerText.includes('100% remote') || lowerText.includes('fully remote') || lowerText.includes('remote only') || lowerText.includes('can work remotely')) {
      return { value: 'REMOTE', confidence: 'HIGH' };
    }

    // Hybrid patterns
    if (lowerText.includes('hybrid') || lowerText.includes('partially remote') || lowerText.includes('2-3 days') || lowerText.includes('3 days')) {
      return { value: 'HYBRID', confidence: 'HIGH' };
    }

    // Onsite patterns
    if (lowerText.includes('onsite') || lowerText.includes('on-site') || lowerText.includes('in-person') || lowerText.includes('office based') || lowerText.includes('on site')) {
      return { value: 'ONSITE', confidence: 'HIGH' };
    }

    // Default to ONSITE if no remote mention found
    return { value: 'ONSITE', confidence: 'LOW' };
  }
}
