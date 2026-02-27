/**
 * WorkHistory Parser Service
 * Regex-based parser for extracting work history from resume text or LinkedIn content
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

// Date patterns to match various date formats
const DATE_PATTERNS = [
  // "Jan 2020 - Dec 2023" or "January 2020 - December 2023"
  /([A-Z][a-z]{2,9})\s+(\d{4})\s*[-–]\s*([A-Z][a-z]{2,9})\s+(\d{4})/gi,
  // "2020 - 2023"
  /(\d{4})\s*[-–]\s*(\d{4})/g,
  // "01/2020 - 12/2023"
  /(\d{1,2})\/(\d{4})\s*[-–]\s*(\d{1,2})\/(\d{4})/g,
  // "2020 - Present"
  /(\d{4})\s*[-–]\s*Present/gi,
  // "Jan 2020 - Present"
  /([A-Z][a-z]{2,9})\s+(\d{4})\s*[-–]\s*Present/gi,
];

// Pattern to match title and company together
const TITLE_COMPANY_PATTERNS = [
  // "Senior Engineer at Google"
  /([A-Z][a-zA-Z\s,.-]+?)\s+(?:at|@|with|for)\s+([A-Z][a-zA-Z0-9\s,.-]+)/,
  // "Google - Senior Engineer"
  /^([A-Z][a-zA-Z0-9\s,.-]+?)\s*[-–]\s*([A-Z][a-zA-Z\s,.-]+)/m,
  // "Senior Engineer (Google)"
  /([A-Z][a-zA-Z\s,.-]+?)\s*\(([A-Z][a-zA-Z0-9\s,.-]+)\)/,
];

// Location patterns
const LOCATION_PATTERNS = [
  // "San Francisco, CA" or "San Francisco, California"
  /([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z]{2}|[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)/,
];

const MONTH_MAP: Record<string, string> = {
  january: '01',
  jan: '01',
  february: '02',
  feb: '02',
  march: '03',
  mar: '03',
  april: '04',
  apr: '04',
  may: '05',
  june: '06',
  jun: '06',
  july: '07',
  jul: '07',
  august: '08',
  aug: '08',
  september: '09',
  sep: '09',
  october: '10',
  oct: '11',
  november: '11',
  nov: '11',
  december: '12',
  dec: '12',
};

export class WorkHistoryParser {
  /**
   * Parse work history text into structured entries
   */
  parse(text: string): ParsedWorkHistoryEntry[] {
    const blocks = this.splitIntoBlocks(text);
    const entries: ParsedWorkHistoryEntry[] = [];

    for (const block of blocks) {
      const entry = this.extractEntry(block);
      if (entry && entry.title && entry.company) {
        entries.push(entry);
      }
    }

    // Sort by confidence (highest first)
    return entries.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Split text into blocks based on common separators
   */
  splitIntoBlocks(text: string): string[] {
    // Split on double newlines or common section headers
    const blocks = text
      .split(/\n\s*\n|Experience:|Work History:|Employment:|Professional Experience:/i)
      .map((block) => block.trim())
      .filter((block) => block.length > 20);

    return blocks;
  }

  /**
   * Extract a work history entry from a text block
   */
  private extractEntry(block: string): ParsedWorkHistoryEntry | null {
    const dates = this.extractDates(block);
    if (!dates.startDate) {
      return null;
    }

    const { title, company } = this.extractCompanyAndTitle(block);
    if (!title || !company) {
      return null;
    }

    const location = this.extractLocation(block);
    const confidence = this.calculateConfidence(block, dates, title, company);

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

  /**
   * Extract start and end dates from a block
   */
  private extractDates(block: string): { startDate?: string; endDate?: string | null } {
    // Try each date pattern
    for (const pattern of DATE_PATTERNS) {
      const match = pattern.exec(block);
      if (match) {
        pattern.lastIndex = 0; // Reset regex state

        // Handle different match groups based on pattern
        if (match.length === 5) {
          // Pattern: Jan 2020 - Dec 2023
          const startMonth = MONTH_MAP[match[1].toLowerCase()];
          const startYear = match[2];
          const endMonth = MONTH_MAP[match[3].toLowerCase()];
          const endYear = match[4];

          if (startMonth && startYear && endMonth && endYear) {
            return {
              startDate: `${startYear}-${startMonth}-01`,
              endDate: `${endYear}-${endMonth}-01`,
            };
          }
        } else if (match.length === 3) {
          // Pattern: 2020 - 2023 or 2020 - Present
          const startYear = match[1];
          const endPart = match[2];

          if (endPart.toLowerCase() === 'present') {
            return {
              startDate: `${startYear}-01-01`,
              endDate: null,
            };
          }

          return {
            startDate: `${startYear}-01-01`,
            endDate: `${endPart}-12-01`,
          };
        } else if (match.length === 6) {
          // Pattern: 01/2020 - 12/2023
          const startMonth = match[1].padStart(2, '0');
          const startYear = match[2];
          const endMonth = match[3].padStart(2, '0');
          const endYear = match[4];

          return {
            startDate: `${startYear}-${startMonth}-01`,
            endDate: `${endYear}-${endMonth}-01`,
          };
        }
      }
    }

    return {};
  }

  /**
   * Extract company and title from a block
   */
  private extractCompanyAndTitle(
    block: string,
  ): { title?: string; company?: string } {
    // Try each title/company pattern
    for (const pattern of TITLE_COMPANY_PATTERNS) {
      const match = pattern.exec(block);
      if (match) {
        // Determine which is title and which is company based on pattern
        if (pattern.source.includes('\\(.*\\)')) {
          // "Title (Company)" pattern
          return { title: match[1].trim(), company: match[2].trim() };
        } else if (pattern.source.includes('at|@|with|for')) {
          // "Title at Company" pattern
          return { title: match[1].trim(), company: match[2].trim() };
        } else {
          // "Company - Title" pattern
          return { company: match[1].trim(), title: match[2].trim() };
        }
      }
    }

    // Fallback: use first line as title, second as company
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2) {
      return { title: lines[0], company: lines[1] };
    }

    return {};
  }

  /**
   * Extract location from a block
   */
  private extractLocation(block: string): string | undefined {
    // Look for location patterns - typically appears near the end of a block or after company
    const locationPatterns = [
      // "San Francisco, CA" or "San Francisco, California" - usually appears after dates
      /(?:[-–]|from)\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z]{2})/,
      /(?:in|at)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*,\s+[A-Z]{2})/i,
    ];

    for (const pattern of locationPatterns) {
      const match = pattern.exec(block);
      if (match) {
        return match[1].trim();
      }
    }

    return undefined;
  }

  /**
   * Calculate confidence score for parsed entry
   */
  private calculateConfidence(
    block: string,
    dates: { startDate?: string; endDate?: string | null },
    title?: string,
    company?: string,
  ): number {
    let confidence = 0;
    const blockLength = block.length;

    // Has both start and end dates (or present)
    if (dates.startDate && dates.endDate !== undefined) {
      confidence += 30;
    } else if (dates.startDate) {
      confidence += 15;
    }

    // Has title
    if (title) {
      confidence += 25;
    }

    // Has company
    if (company) {
      confidence += 25;
    }

    // Has substantial text content (likely more details)
    if (blockLength > 100) {
      confidence += 10;
    }

    // Has location
    if (block.includes(',') && /[A-Z]{2}/.test(block)) {
      confidence += 10;
    }

    return Math.min(confidence, 100);
  }
}
