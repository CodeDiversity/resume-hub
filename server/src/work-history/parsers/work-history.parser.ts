/**
 * WorkHistory Parser Service
 * Parses work history from resume text, LinkedIn copy-paste, or other common formats.
 *
 * Supported formats:
 *   - LinkedIn paste (Title / Company · Type / Dates · Duration / Location)
 *   - Traditional resume (Title | Company | Location \n Dates)
 *   - "Title at Company" / "Company – Title" inline styles
 *   - Plain multi-line blocks separated by blank lines
 */

export interface ParsedWorkHistoryEntry {
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  rawText: string;
  confidence: number;
}

// ────────────────────────────────────────────────────────────
// Month helpers
// ────────────────────────────────────────────────────────────

const MONTH_MAP: Record<string, string> = {
  january: '01', jan: '01',
  february: '02', feb: '02',
  march: '03', mar: '03',
  april: '04', apr: '04',
  may: '05',
  june: '06', jun: '06',
  july: '07', jul: '07',
  august: '08', aug: '08',
  september: '09', sep: '09', sept: '09',
  october: '10', oct: '10',
  november: '11', nov: '11',
  december: '12', dec: '12',
};

const MONTH_NAMES = Object.keys(MONTH_MAP).join('|');

// ────────────────────────────────────────────────────────────
// Date regex factories (always return NEW RegExp – no global state)
// ────────────────────────────────────────────────────────────

// Matches -, –, —, or the word "to" surrounded by whitespace
const SEP = '(?:[-–—]|\\s+to\\s+)';

function makeDatePatterns(): RegExp[] {
  // Order matters: more-specific patterns first.
  return [
    // "Jan 2020 - Present" / "January 2020 – present" / "Sep 2012 to present"
    new RegExp(
      `(${MONTH_NAMES})\\s+(\\d{4})\\s*${SEP}\\s*(?:present|current|now)`,
      'i',
    ),
    // "Jan 2020 - Dec 2023" / "September 2012 to May 2016"
    new RegExp(
      `(${MONTH_NAMES})\\s+(\\d{4})\\s*${SEP}\\s*(${MONTH_NAMES})\\s+(\\d{4})`,
      'i',
    ),
    // "01/2020 - 12/2023" or "1/2020 – 12/2023"
    new RegExp(`(\\d{1,2})/(\\d{4})\\s*${SEP}\\s*(\\d{1,2})/(\\d{4})`),
    // "01/2020 - Present"
    new RegExp(`(\\d{1,2})/(\\d{4})\\s*${SEP}\\s*(?:present|current|now)`, 'i'),
    // "2020 - Present"
    new RegExp(`(\\d{4})\\s*${SEP}\\s*(?:present|current|now)`, 'i'),
    // "2020 - 2023"
    new RegExp(`(\\d{4})\\s*${SEP}\\s*(\\d{4})`),
  ];
}

/**
 * Build a combined regex that matches any date range pattern (for stripping).
 */
function makeDateRangeStripPattern(): RegExp {
  return new RegExp(
    // Month YYYY sep Month YYYY
    `(?:${MONTH_NAMES})\\s+\\d{4}\\s*${SEP}\\s*(?:${MONTH_NAMES})\\s+\\d{4}` +
    // Month YYYY sep Present
    `|(?:${MONTH_NAMES})\\s+\\d{4}\\s*${SEP}\\s*(?:present|current|now)` +
    // MM/YYYY sep MM/YYYY
    `|\\d{1,2}/\\d{4}\\s*${SEP}\\s*\\d{1,2}/\\d{4}` +
    // MM/YYYY sep Present
    `|\\d{1,2}/\\d{4}\\s*${SEP}\\s*(?:present|current|now)` +
    // YYYY sep Present
    `|\\d{4}\\s*${SEP}\\s*(?:present|current|now)` +
    // YYYY sep YYYY
    `|\\d{4}\\s*${SEP}\\s*\\d{4}`,
    'i',
  );
}

// ────────────────────────────────────────────────────────────
// Common job-title keywords (used for heuristics)
// ────────────────────────────────────────────────────────────

const JOB_TITLE_KEYWORDS = /\b(?:engineer|developer|manager|director|analyst|designer|architect|lead|senior|junior|staff|principal|intern|coordinator|specialist|consultant|administrator|associate|vp|vice president|head of|chief|cto|cfo|ceo|coo|founder|co-founder)\b/i;

// LinkedIn-style employment type markers
const EMPLOYMENT_TYPE_PATTERN = /\s*·\s*(?:Full-time|Part-time|Contract|Freelance|Internship|Self-employed|Seasonal|Apprenticeship)\s*/i;

// Duration pattern that LinkedIn appends: "· 3 yrs 2 mos" or "· 1 yr"
const DURATION_PATTERN = /\s*·\s*\d+\s*(?:yr|yrs|year|years)(?:\s+\d+\s*(?:mo|mos|month|months))?\s*/i;

// ────────────────────────────────────────────────────────────
// Location patterns
// ────────────────────────────────────────────────────────────

const LOCATION_PATTERNS: RegExp[] = [
  // US: "San Francisco, CA" / "New York, New York"
  /([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z]{2})\b/,
  // US with full state: "San Francisco, California"
  /([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z][a-z]{2,})/,
  // "Greater <City> Area" (LinkedIn)
  /(Greater\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*\s+Area)/i,
  // Remote variants
  /\b(Remote)\b/i,
  // City, Country: "London, United Kingdom"
  /([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)/,
];

// Section header patterns (to strip before parsing)
const SECTION_HEADERS = /^(?:Experience|Work\s*History|Employment(?:\s*History)?|Professional\s*Experience|Work\s*Experience)\s*:?\s*$/im;

// ────────────────────────────────────────────────────────────
// Parser class
// ────────────────────────────────────────────────────────────

export class WorkHistoryParser {
  /**
   * Parse work history text into structured entries.
   * Returns entries sorted by start date descending, with a confidence score.
   */
  parse(text: string): ParsedWorkHistoryEntry[] {
    if (!text || typeof text !== 'string') return [];

    // Normalize whitespace but preserve newlines
    const normalized = text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\t/g, ' ');

    // Try LinkedIn format first (most structured)
    const linkedInEntries = this.parseLinkedIn(normalized);
    if (linkedInEntries.length > 0) {
      return this.deduplicateAndSort(linkedInEntries);
    }

    // Fall back to generic resume parsing
    const blocks = this.splitIntoBlocks(normalized);
    const entries: ParsedWorkHistoryEntry[] = [];

    for (const block of blocks) {
      const entry = this.extractEntry(block);
      if (entry && entry.title && entry.company) {
        entries.push(entry);
      }
    }

    return this.deduplicateAndSort(entries);
  }

  // ──────────────────────────────────────────────────────────
  // LinkedIn-specific parsing
  // ──────────────────────────────────────────────────────────

  /**
   * Detect and parse LinkedIn copy-paste format.
   *
   * LinkedIn entries typically look like:
   *   Senior Software Engineer
   *   Google · Full-time
   *   Jan 2020 - Present · 3 yrs 2 mos
   *   Mountain View, CA
   *
   * Or with nested roles under one company:
   *   Google · Full-time
   *   5 yrs 2 mos
   *   Senior Software Engineer
   *   Jan 2022 - Present · 2 yrs
   *   Software Engineer
   *   Jan 2020 - Jan 2022 · 2 yrs
   */
  private parseLinkedIn(text: string): ParsedWorkHistoryEntry[] {
    // Quick heuristic: LinkedIn pastes typically contain "· Full-time" style markers
    if (!EMPLOYMENT_TYPE_PATTERN.test(text) && !DURATION_PATTERN.test(text)) {
      return [];
    }

    const entries: ParsedWorkHistoryEntry[] = [];
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

    let i = 0;
    while (i < lines.length) {
      // Skip section headers
      if (SECTION_HEADERS.test(lines[i])) {
        i++;
        continue;
      }

      const result = this.tryParseLinkedInEntry(lines, i);
      if (result) {
        entries.push(...result.entries);
        i = result.nextIndex;
      } else {
        i++;
      }
    }

    return entries;
  }

  /**
   * Attempt to parse one LinkedIn entry starting at line index `start`.
   * Returns parsed entries (potentially multiple for nested/multi-role)
   * and the next line index to continue from.
   */
  private tryParseLinkedInEntry(
    lines: string[],
    start: number,
  ): { entries: ParsedWorkHistoryEntry[]; nextIndex: number } | null {
    // Look for a date line within the next few lines — that anchors an entry.
    const lookahead = Math.min(start + 6, lines.length);
    let dateLineIdx = -1;
    let dates: ReturnType<WorkHistoryParser['extractDates']> = {};

    for (let j = start; j < lookahead; j++) {
      dates = this.extractDates(lines[j]);
      if (dates.startDate) {
        dateLineIdx = j;
        break;
      }
    }

    if (dateLineIdx === -1) return null;

    // Gather candidate lines above the date line (title, company)
    const preLines = lines.slice(start, dateLineIdx);
    // Line after date might be location
    const postLineIdx = dateLineIdx + 1;

    let title: string | undefined;
    let company: string | undefined;
    let location: string | undefined;

    // Parse lines before date for title/company
    for (const line of preLines) {
      const stripped = line
        .replace(EMPLOYMENT_TYPE_PATTERN, '')
        .replace(DURATION_PATTERN, '')
        .trim();

      if (!stripped) continue;

      // If line contains employment type marker, it's likely the company line
      if (EMPLOYMENT_TYPE_PATTERN.test(line)) {
        company = stripped;
      } else if (!title) {
        // Check if this looks like a "Title at Company" line first
        const inline = this.extractInlineTitleCompany(stripped);
        if (inline.title && inline.company) {
          title = inline.title;
          company = inline.company;
        } else {
          title = stripped;
        }
      } else if (!company) {
        company = stripped;
      }
    }

    if (!title || !company) return null;

    // Clean up the date line (remove duration suffix)
    const dateLine = lines[dateLineIdx]
      .replace(DURATION_PATTERN, '')
      .trim();

    // Check for location on next line
    if (postLineIdx < lines.length) {
      const possibleLoc = lines[postLineIdx].trim();
      if (this.looksLikeLocation(possibleLoc)) {
        location = possibleLoc;
      }
    }

    const nextIndex = location ? postLineIdx + 1 : postLineIdx;

    // Collect bullet points following the entry
    let bulletEnd = nextIndex;
    while (bulletEnd < lines.length) {
      const line = lines[bulletEnd];
      if (line.startsWith('-') || line.startsWith('•') || line.startsWith('*')) {
        bulletEnd++;
      } else {
        break;
      }
    }

    const rawText = lines.slice(start, bulletEnd).join('\n');
    const confidence = this.calculateConfidence(
      rawText, dates, title, company, location, true,
    );

    const entries: ParsedWorkHistoryEntry[] = [{
      company,
      title,
      startDate: dates.startDate!,
      endDate: dates.endDate,
      location,
      rawText,
      confidence,
    }];

    return { entries, nextIndex: bulletEnd };
  }

  // ──────────────────────────────────────────────────────────
  // Generic resume parsing
  // ──────────────────────────────────────────────────────────

  /**
   * Split text into blocks, each likely representing one job entry.
   */
  splitIntoBlocks(text: string): string[] {
    // Remove section headers
    let cleaned = text.replace(SECTION_HEADERS, '\n\n');

    // Split on double-newlines (2+ blank lines)
    const rawBlocks = cleaned.split(/\n\s*\n+/);

    const blocks: string[] = [];
    for (const raw of rawBlocks) {
      const trimmed = raw.trim();
      // Need at least some substance
      if (trimmed.length < 10) continue;
      // Must contain at least a date-like reference to be a work entry
      if (this.containsDateReference(trimmed)) {
        blocks.push(trimmed);
      }
    }

    return blocks;
  }

  /**
   * Quick check if a block contains anything resembling a date range.
   */
  private containsDateReference(block: string): boolean {
    return /\d{4}\s*[-–—]|[-–—]\s*(?:present|current|now)/i.test(block) ||
      /\d{4}\s+to\s+/i.test(block) ||
      /\d{1,2}\/\d{4}/i.test(block) ||
      new RegExp(`(?:${MONTH_NAMES})\\s+\\d{4}`, 'i').test(block);
  }

  /**
   * Strip a date range from a line and return the remaining text.
   * e.g. "IT Consultant September 2012 to May 2016" → "IT Consultant"
   */
  private stripDateRange(text: string): string {
    return text.replace(makeDateRangeStripPattern(), '').trim();
  }

  /**
   * Extract a work history entry from a generic text block.
   */
  private extractEntry(block: string): ParsedWorkHistoryEntry | null {
    const dates = this.extractDates(block);
    if (!dates.startDate) return null;

    const { title, company } = this.extractCompanyAndTitle(block);
    if (!title || !company) return null;

    const location = this.extractLocation(block);
    const confidence = this.calculateConfidence(
      block, dates, title, company, location, false,
    );

    return {
      company,
      title,
      startDate: dates.startDate,
      endDate: dates.endDate,
      location,
      rawText: block,
      confidence,
    };
  }

  // ──────────────────────────────────────────────────────────
  // Date extraction
  // ──────────────────────────────────────────────────────────

  /**
   * Extract start and end dates from text.
   * Uses fresh RegExp instances each time to avoid stale lastIndex.
   */
  extractDates(text: string): { startDate?: string; endDate?: string | null } {
    const patterns = makeDatePatterns();

    for (const pattern of patterns) {
      const match = pattern.exec(text);
      if (!match) continue;

      // Identify which pattern matched based on structure
      const source = pattern.source;

      // "Month YYYY - Present"
      if (/present|current|now/i.test(source) && match.length === 3) {
        const month = MONTH_MAP[match[1].toLowerCase()];
        const year = match[2];
        if (month && year) {
          return { startDate: `${year}-${month}-01`, endDate: null };
        }
      }

      // "Month YYYY - Month YYYY"
      if (match.length === 5 && MONTH_MAP[match[1].toLowerCase()]) {
        const sm = MONTH_MAP[match[1].toLowerCase()];
        const sy = match[2];
        const em = MONTH_MAP[match[3].toLowerCase()];
        const ey = match[4];
        if (sm && sy && em && ey) {
          return {
            startDate: `${sy}-${sm}-01`,
            endDate: `${ey}-${em}-01`,
          };
        }
      }

      // "MM/YYYY - MM/YYYY"
      if (match.length === 5 && /\d{1,2}/.test(match[1]) && match[1].length <= 2) {
        const sm = match[1].padStart(2, '0');
        const sy = match[2];
        const em = match[3].padStart(2, '0');
        const ey = match[4];
        return {
          startDate: `${sy}-${sm}-01`,
          endDate: `${ey}-${em}-01`,
        };
      }

      // "MM/YYYY - Present"
      if (/present|current|now/i.test(source) && match.length === 3 && match[1].length <= 2) {
        const sm = match[1].padStart(2, '0');
        const sy = match[2];
        return { startDate: `${sy}-${sm}-01`, endDate: null };
      }

      // "YYYY - Present" (match.length === 2 because only 1 group)
      if (/present|current|now/i.test(source) && match.length === 2) {
        return { startDate: `${match[1]}-01-01`, endDate: null };
      }

      // "YYYY - YYYY"
      if (match.length === 3 && /^\d{4}$/.test(match[1]) && /^\d{4}$/.test(match[2])) {
        return {
          startDate: `${match[1]}-01-01`,
          endDate: `${match[2]}-12-01`,
        };
      }
    }

    return {};
  }

  // ──────────────────────────────────────────────────────────
  // Title & Company extraction
  // ──────────────────────────────────────────────────────────

  /**
   * Extract company and title from a block using multiple strategies.
   */
  private extractCompanyAndTitle(
    block: string,
  ): { title?: string; company?: string } {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

    // Strategy 1: Pipe/bar-separated header ("Senior Engineer | Google | San Francisco, CA")
    // Run this first so pipe characters aren't misinterpreted by other strategies.
    for (const line of lines.slice(0, 2)) {
      if (!line.includes('|')) continue;
      const parts = line.split(/\s*[|]\s*/).filter(Boolean);
      if (parts.length >= 2) {
        const titleIdx = parts.findIndex((p) => JOB_TITLE_KEYWORDS.test(p));
        if (titleIdx !== -1) {
          const companyIdx = titleIdx === 0 ? 1 : 0;
          return {
            title: parts[titleIdx].trim(),
            company: parts[companyIdx].trim(),
          };
        }
        // Default: first = title, second = company
        return { title: parts[0].trim(), company: parts[1].trim() };
      }
    }

    // Strategy 2: Inline patterns ("Title at Company", "Company – Title", etc.)
    // Skip lines that look like date ranges to avoid misidentifying dates as titles.
    for (const line of lines.slice(0, 3)) {
      if (this.containsDateReference(line)) continue;
      const result = this.extractInlineTitleCompany(line);
      if (result.title && result.company) return result;
    }

    // Strategy 3: Build candidate lines — strip dates from lines that have them,
    // keep pure non-date lines as-is, skip bullets and pure location lines.
    const candidateLines: string[] = [];
    for (const line of lines) {
      if (this.looksLikeBullet(line)) continue;

      if (this.containsDateReference(line)) {
        // Strip the date portion; keep any remaining text (e.g. a title)
        const stripped = this.stripDateRange(line).replace(EMPLOYMENT_TYPE_PATTERN, '').trim();
        if (stripped.length > 1 && !this.looksLikeLocation(stripped)) {
          candidateLines.push(stripped);
        }
      } else if (!this.looksLikeLocation(line)) {
        candidateLines.push(line.replace(EMPLOYMENT_TYPE_PATTERN, '').trim());
      }
    }

    if (candidateLines.length >= 2) {
      // Heuristic: if one line matches job keywords, that's the title
      const withKeyword = candidateLines.findIndex((l) =>
        JOB_TITLE_KEYWORDS.test(l),
      );
      if (withKeyword !== -1) {
        const titleLine = candidateLines[withKeyword];
        const companyLine = candidateLines[withKeyword === 0 ? 1 : 0];
        return { title: titleLine, company: companyLine };
      }

      // Default: first line = title, second = company
      return { title: candidateLines[0], company: candidateLines[1] };
    }

    if (candidateLines.length === 1) {
      // Only one candidate — try inline extraction on it
      const result = this.extractInlineTitleCompany(candidateLines[0]);
      if (result.title && result.company) return result;
    }

    return {};
  }

  /**
   * Try to extract title and company from a single line.
   * Handles "Title at Company", "Title @ Company", "Company – Title", "Title (Company)" etc.
   */
  private extractInlineTitleCompany(
    line: string,
  ): { title?: string; company?: string } {
    // "Title at Company" / "Title @ Company"
    const atMatch = line.match(
      /^(.+?)\s+(?:at|@)\s+(.+?)$/i,
    );
    if (atMatch) {
      return { title: atMatch[1].trim(), company: atMatch[2].trim() };
    }

    // "Title (Company)"
    const parenMatch = line.match(/^(.+?)\s*\((.+?)\)\s*$/);
    if (parenMatch && parenMatch[1].length > 2 && parenMatch[2].length > 1) {
      return { title: parenMatch[1].trim(), company: parenMatch[2].trim() };
    }

    // "Company — Title" or "Company – Title" or "Company - Title"
    // Only if the separator is surrounded by meaningful text and one side has a job keyword
    const dashMatch = line.match(/^(.+?)\s*[-–—]\s*(.+?)$/);
    if (dashMatch) {
      const left = dashMatch[1].trim();
      const right = dashMatch[2].trim();
      if (left.length > 1 && right.length > 1) {
        // If right side has job keywords, left = company
        if (JOB_TITLE_KEYWORDS.test(right)) {
          return { company: left, title: right };
        }
        // If left side has job keywords, left = title
        if (JOB_TITLE_KEYWORDS.test(left)) {
          return { title: left, company: right };
        }
        // Default: first part = company, second = title (most common convention)
        return { company: left, title: right };
      }
    }

    // "Title, Company" (comma-separated, only if no location-like pattern)
    const commaMatch = line.match(/^(.+?),\s+(.+?)$/);
    if (
      commaMatch &&
      !this.looksLikeLocation(line) &&
      (JOB_TITLE_KEYWORDS.test(commaMatch[1]) || JOB_TITLE_KEYWORDS.test(commaMatch[2]))
    ) {
      if (JOB_TITLE_KEYWORDS.test(commaMatch[1])) {
        return { title: commaMatch[1].trim(), company: commaMatch[2].trim() };
      }
      return { company: commaMatch[1].trim(), title: commaMatch[2].trim() };
    }

    return {};
  }

  // ──────────────────────────────────────────────────────────
  // Location extraction
  // ──────────────────────────────────────────────────────────

  /**
   * Extract location from text block.
   */
  private extractLocation(block: string): string | undefined {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

    // Check each line (prefer later lines — location usually follows dates)
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (this.looksLikeLocation(line)) {
        return line;
      }
    }

    // Try extracting from within lines, but reject false positives
    for (const pattern of LOCATION_PATTERNS) {
      const match = pattern.exec(block);
      if (match) {
        const candidate = match[1].trim();
        // Skip if the match contains job title keywords (e.g. "Developer, Senior")
        if (JOB_TITLE_KEYWORDS.test(candidate)) continue;
        return candidate;
      }
    }

    return undefined;
  }

  /**
   * Heuristic: does this string look like a standalone location?
   */
  private looksLikeLocation(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;

    // Remote
    if (/^remote$/i.test(trimmed)) return true;

    // "Greater X Area"
    if (/^greater\s+/i.test(trimmed) && /\barea\b/i.test(trimmed)) return true;

    // Pure "City, ST" or "City, State/Country" — the ENTIRE line must be the location.
    // Must be short (real locations are typically < 30 chars) and not contain job keywords.
    if (
      /^[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z][a-zA-Z\s]*$/m.test(trimmed) &&
      trimmed.length < 30 &&
      !JOB_TITLE_KEYWORDS.test(trimmed)
    ) {
      return true;
    }

    return false;
  }

  /**
   * Check if line is a bullet point.
   */
  private looksLikeBullet(line: string): boolean {
    return /^\s*[-•*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line);
  }

  // ──────────────────────────────────────────────────────────
  // Confidence scoring
  // ──────────────────────────────────────────────────────────

  /**
   * Calculate confidence score (0–100) for a parsed entry.
   */
  private calculateConfidence(
    rawText: string,
    dates: { startDate?: string; endDate?: string | null },
    title?: string,
    company?: string,
    location?: string,
    isLinkedIn?: boolean,
  ): number {
    let score = 0;

    // Date range completeness
    if (dates.startDate && dates.endDate !== undefined) {
      score += 25; // has start + end/present
    } else if (dates.startDate) {
      score += 12;
    }

    // Title quality
    if (title) {
      score += 15;
      if (JOB_TITLE_KEYWORDS.test(title)) {
        score += 10; // recognized job-title keyword
      }
    }

    // Company
    if (company) {
      score += 15;
      if (company.length > 1 && company.length < 80) {
        score += 5; // reasonable length
      }
    }

    // Location
    if (location) {
      score += 10;
    }

    // Bullet points / details present
    const bulletCount = (rawText.match(/^\s*[-•*]\s+/gm) || []).length;
    if (bulletCount >= 1) score += 5;
    if (bulletCount >= 3) score += 5;

    // LinkedIn format bonus (higher structural confidence)
    if (isLinkedIn) {
      score += 10;
    }

    return Math.min(score, 100);
  }

  // ──────────────────────────────────────────────────────────
  // Dedup / sort
  // ──────────────────────────────────────────────────────────

  /**
   * Remove duplicate entries (same company + title + start date)
   * and sort by confidence descending, then by start date descending.
   */
  private deduplicateAndSort(entries: ParsedWorkHistoryEntry[]): ParsedWorkHistoryEntry[] {
    const seen = new Set<string>();
    const unique: ParsedWorkHistoryEntry[] = [];

    for (const entry of entries) {
      const key = `${entry.company.toLowerCase()}|${entry.title.toLowerCase()}|${entry.startDate}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(entry);
      }
    }

    return unique.sort((a, b) => {
      // Primary: confidence descending
      if (b.confidence !== a.confidence) return b.confidence - a.confidence;
      // Secondary: start date descending
      return b.startDate.localeCompare(a.startDate);
    });
  }
}
