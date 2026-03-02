# Phase 15: Work History Import - Research

**Researched:** 2026-02-27
**Domain:** Text Parsing / Data Import / Resume Extraction
**Confidence:** HIGH

## Summary

Phase 15 adds import functionality for work history from two sources: LinkedIn profile URL (WORK-06) and pasted resume text (WORK-07). The project already has a parser service in the server that handles keyword extraction - this can be extended for work history parsing. The recommended approach is a regex-based parser that extracts job title, company, dates, and location from text, with user review before saving. LinkedIn import is best handled as a "paste content" flow since LinkedIn's API requires partnership.

**Primary recommendation:** Build a regex-based text parser in the server that extracts work history entries from pasted content. For LinkedIn, use a "copy/paste your profile" approach rather than API integration. Extend the existing parser service rather than creating new dependencies.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| WORK-06 | User can import work history from LinkedIn profile URL | Regex-based parser extracts entries from pasted content |
| WORK-07 | User can paste text and parse into work history entries | Extend existing parser.service.ts, use CreateWorkHistoryDto |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Pre-installed |
| @mui/material | 7.3.8 | Component library | Pre-installed |
| NestJS | 11.1.14 | Backend framework | Pre-installed |
| Prisma | 6.19.2 | ORM | Pre-installed |

### Supporting (NEW - to add)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| date-fns | ^4.1.0 | Date parsing | For flexible date format parsing (optional - can use native Date) |

**Installation:**
```bash
# Server side - if needed for date parsing
cd server && npm install date-fns

# No new client packages required
```

**Note:** No external APIs or scraping services needed. Regex-based parsing is self-contained and reliable.

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── work-history/
│   ├── dto/
│   │   ├── create-work-history.dto.ts    # Existing
│   │   └── parse-work-history.dto.ts     # NEW - input DTO for import
│   ├── parsers/
│   │   ├── work-history.parser.ts        # NEW - regex-based parser
│   │   └── work-history.parser.spec.ts   # NEW - unit tests
│   ├── work-history.controller.ts        # Existing - add import endpoint
│   └── work-history.service.ts           # Existing - add import method

client/src/
├── features/
│   └── work-history/
│       ├── components/
│       │   ├── ImportDialog.tsx          # NEW - import modal
│       │   ├── LinkedInImport.tsx        # NEW - LinkedIn import tab
│       │   └── TextImport.tsx           # NEW - text paste tab
│       ├── WorkHistoryPage.tsx           # Existing
│       └── hooks/
│           └── useWorkHistoryImport.ts   # NEW - import logic hook
```

### Pattern 1: Parser Service Extension (Following Existing Parser)
**What:** Extend the existing parser.service.ts with work history extraction methods
**When to use:** For parsing resume text into structured data
**Example:**
- Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts`
- Extend with `extractWorkHistoryEntries(text: string): ParsedWorkHistoryEntry[]`

### Pattern 2: Import Dialog with Review (Following JobForm)
**What:** Modal dialog that shows parsed entries, allows user to review/edit before saving
**When to use:** For import flows that require user validation
**Example:** Similar to JobForm - show parsed data in editable fields, confirm button saves all

### Pattern 3: Batch Create with Transaction
**What:** Create multiple work history entries in a single operation
**When to use:** For importing multiple parsed entries at once
**Example:** Use Prisma transaction to create all entries or none on failure

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LinkedIn API integration | Custom scraping | User pastes content | LinkedIn API requires partnership, ToS restrictions |
| Date format parsing | Custom date parser | Native Date.parse() or date-fns | Handles most formats reliably |
| External parsing service | Third-party API | Regex-based parser | Self-contained, no dependencies, works offline |

**Key insight:** LinkedIn doesn't provide public API access to profile data. The practical solution is asking users to paste content (from LinkedIn export or copy-paste from profile view).

## Common Pitfalls

### Pitfall 1: Overly Complex Regex
**What goes wrong:** Parser fails on valid resume formats
**Why it happens:** Trying to match every possible format
**How to avoid:** Start with common formats, provide fallback for manual entry
**Warning signs:** Low success rate on test resumes

### Pitfall 2: Not Handling Date Overlap
**What goes wrong:** Imported entries fail validation due to date overlap
**Why it happens:** Server already has entries with overlapping dates
**How to avoid:** Show warning before import, allow user to skip/merge duplicates
**Warning signs:** Import succeeds but entries not created

### Pitfall 3: No User Review Step
**What goes wrong:** Incorrectly parsed entries saved as-is
**Why it happens:** Auto-save without validation
**How to avoid:** Always show parsed entries for review before saving
**Warning signs:** User can't edit after import

### Pitfall 4: LinkedIn URL Without Content
**What goes wrong:** User enters URL but nothing happens
**Why it happens:** No scraping capability
**How to avoid:** Clarify UI to say "paste your LinkedIn content" not "enter URL"
**Warning signs:** Users confused by input field

## Code Examples

### Regex Parser Pattern (server/src/work-history/parsers/work-history.parser.ts)
```typescript
// Pattern for extracting work history from resume text
// Handles common formats:
// "Company Name - Job Title | Jan 2020 - Dec 2023"
// Title at "Job Company Name (2020 - 2023)"
// "Company Name\nJob Title\nJan 2020 - Present"

export interface ParsedWorkHistoryEntry {
  company: string;
  title: string;
  startDate?: string;
  endDate?: string | null;
  location?: string;
  rawText: string;
  confidence: number; // 0- how confident the1, parser is
}

export class WorkHistoryParser {
  // Common date patterns
  private static readonly DATE_PATTERNS = [
    // "Jan 2020 - Dec 2023" or "January 2020 - December 2023"
    /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(\d{4})\s*[-–]\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)?\s*(\d{4})?/gi,
    // "2020 - 2023"
    /(\d{4})\s*[-–]\s*(\d{4}|Present)/g,
    // "01/2020 - 12/2023"
    /(\d{1,2}\/\d{4})\s*[-–]\s*(\d{1,2}\/\d{4}|Present)/g,
  ];

  // Company/Title patterns
  private static readonly TITLE_COMPANY_PATTERNS = [
    // "Senior Engineer at Google"
    /^(.+?)\s+at\s+(.+)$/,
    // "Google - Senior Engineer"
    /^(.+?)\s*[-|]\s*(.+)$/,
    // "Company Name\nJob Title"
  ];

  /**
   * Parse resume text into work history entries
   * Returns array of parsed entries with confidence scores
   */
  parse(text: string): ParsedWorkHistoryEntry[] {
    const entries: ParsedWorkHistoryEntry[] = [];

    // Split text into potential entry blocks
    // Look for date patterns as delimiters
    const blocks = this.splitIntoBlocks(text);

    for (const block of blocks) {
      const entry = this.parseBlock(block);
      if (entry && entry.confidence > 0.3) {
        entries.push(entry);
      }
    }

    return entries;
  }

  private splitIntoBlocks(text: string): string[] {
    // Split on double newlines or known section headers
    return text
      .split(/(?:\n\n|Experience:|Work History:|Employment:)/i)
      .map(b => b.trim())
      .filter(Boolean);
  }

  private parseBlock(block: string): ParsedWorkHistoryEntry | null {
    // Extract dates
    const dates = this.extractDates(block);
    if (!dates.startDate) return null;

    // Extract company and title
    const { company, title } = this.extractCompanyAndTitle(block);

    if (!company || !title) return {
      company,
 null;

    return      title,
      startDate: dates.startDate,
      endDate: dates.endDate,
      location: this.extractLocation(block),
      rawText: block,
      confidence: this.calculateConfidence(block),
    };
  }

  private extractDates(block: string): { startDate?: string; endDate?: string | null } {
    // Try each date pattern
    for (const pattern of WorkHistoryParser.DATE_PATTERNS) {
      const match = pattern.exec(block);
      if (match) {
        // Parse and convert to ISO format
        return this.parseDateMatch(match);
      }
    }
    return {};
  }

  private parseDateMatch(match: RegExpMatchArray): { startDate?: string; endDate?: string | null } {
    // Convert various date formats to ISO (YYYY-MM-DD)
    // Implementation depends on specific pattern matched
    // Returns undefined for unparseable, null for "Present"
  }

  private extractCompanyAndTitle(block: string): { company?: string; title?: string } {
    for (const pattern of WorkHistoryParser.TITLE_COMPANY_PATTERNS) {
      const match = block.match(pattern);
      if (match) {
        return { company: match[2], title: match[1] };
      }
    }
    return {};
  }

  private extractLocation(block: string): string | undefined {
    // Look for location patterns: "San Francisco, CA", "Remote", etc.
    const locationPattern = /(?:Location|Based in)[:\s]+(.+?)(?:\n|$)/i;
    const match = block.match(locationPattern);
    return match?.[1]?.trim();
  }

  private calculateConfidence(block: string): number {
    let score = 0.5; // Base score

    // Boost for having dates
    if (/\d{4}/.test(block)) score += 0.2;

    // Boost for clear structure
    if (/at|-/.test(block)) score += 0.1;

    // Boost for location
    if (/[A-Z][a-z]+,\s*[A-Z]{2}/.test(block)) score += 0.1;

    // Cap at 1.0
    return Math.min(score, 1.0);
  }
}
```

### Import Controller Endpoint (server/src/work-history/work-history.controller.ts)
```typescript
import { Body, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ParseWorkHistoryDto } from './dto/parse-work-history.dto';
import { WorkHistoryService } from './work-history.service';
import { WorkHistoryParser } from './parsers/work-history.parser';

@Controller('work-history')
export class WorkHistoryController {
  constructor(
    private readonly workHistoryService: WorkHistoryService,
  ) {}

  private readonly parser = new WorkHistoryParser();

  /**
   * Parse text to extract work history entries (no save)
   * POST /work-history/parse
   */
  @Post('parse')
  @UseGuards(AuthGuard('jwt'))
  parseWorkHistory(@Body() dto: ParseWorkHistoryDto) {
    const entries = this.parser.parse(dto.text);
    return { entries };
  }

  /**
   * Import multiple work history entries
   * POST /work-history/import
   */
  @Post('import')
  @UseGuards(AuthGuard('jwt'))
  async importWorkHistory(
    @Body() dto: ImportWorkHistoryDto,
    @Request() req,
  ) {
    // Validate entries don't overlap with existing
    const existing = await this.workHistoryService.findAll(req.user.id);

    const results = {
      imported: [] as WorkHistory[],
      skipped: [] as { entry: ParsedWorkHistoryEntry; reason: string }[],
    };

    for (const entry of dto.entries) {
      const hasOverlap = this.checkDateOverlap(existing, entry);
      if (hasOverlap) {
        results.skipped.push({ entry, reason: 'Date overlap with existing entry' });
        continue;
      }

      const created = await this.workHistoryService.create({
        ...entry,
        userId: req.user.id,
      });
      results.imported.push(created);
    }

    return results;
  }
}
```

### Import Dialog Component (client/src/features/work-history/components/ImportDialog.tsx)
```tsx
import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, Tab, Tabs, Typography, Card, CardContent
} from '@mui/material';
import { parseWorkHistory, importWorkHistory } from '../../services/workHistory';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export default function ImportDialog({ open, onClose, onImportComplete }: ImportDialogProps) {
  const [tab, setTab] = useState(0);
  const [text, setText] = useState('');
  const [parsedEntries, setParsedEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const handleParse = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await parseWorkHistory(text);
      setParsedEntries(result.entries);
    } catch (error) {
      console.error('Parse failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    setLoading(true);
    try {
      const result = await importWorkHistory(parsedEntries);
      setImportResult(result);
      onImportComplete();
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Import Work History</DialogTitle>
      <DialogContent>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Paste Resume Text" />
          <Tab label="LinkedIn" />
        </Tabs>

        <TabPanel value={tab} index={0}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Paste your resume text or work experience description. We'll try to extract
            the company, job title, and dates.
          </Typography>
          <TextField
            multiline
            rows={8}
            fullWidth
            placeholder="Paste resume text here...

Example:
Google - Senior Software Engineer
Jan 2020 - Present
San Francisco, CA
- Led development of...
- Built scalable..."

            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={handleParse}
            disabled={!text.trim() || loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Parsing...' : 'Parse Text'}
          </Button>
        </TabPanel>

        <TabPanel value={tab} index={1}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            LinkedIn doesn't provide a public API, so you can paste your work history
            from your LinkedIn profile. Copy the text from your profile's "Experience"
            section and paste it below.
          </Typography>
          <TextField
            multiline
            rows={8}
            fullWidth
            placeholder="Paste your LinkedIn experience section here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={handleParse}
            disabled={!text.trim() || loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Parsing...' : 'Parse from LinkedIn'}
          </Button>
        </TabPanel>

        {/* Parsed Entries Review */}
        {parsedEntries.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Review Parsed Entries ({parsedEntries.length})
            </Typography>
            {parsedEntries.map((entry, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {entry.title}
                  </Typography>
                  <Typography variant="body2" color="primary">
                    {entry.company}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {entry.startDate} - {entry.endDate || 'Present'}
                    {entry.location && ` | ${entry.location}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Confidence: {Math.round(entry.confidence * 100)}%
                  </Typography>
                </CardContent>
              </Card>
            ))}
            <Button
              variant="contained"
              color="success"
              onClick={handleImport}
              disabled={loading}
              fullWidth
            >
              {loading ? 'Importing...' : `Import ${parsedEntries.length} Entries`}
            </Button>
          </Box>
        )}

        {/* Import Result */}
        {importResult && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
            <Typography>
              Successfully imported {importResult.imported.length} entries
              {importResult.skipped.length > 0 &&
                ` (${importResult.skipped.length} skipped due to date overlap)`}
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Third-party scraping | User-paste content | Now | Avoids API complexity, ToS issues |
| Auto-save imports | Review before save | Now | User validates accuracy |
| Single entry import | Batch import with overlap check | Now | Handles multiple entries safely |

**Deprecated/outdated:**
- LinkedIn API integration - Not available without partnership

## Open Questions

1. **Date Overlap Handling**
   - What we know: Server validates date overlap on create
   - What's unclear: Should we auto-skip, warn, or allow user to choose?
   - Recommendation: Skip with warning in result, let user manually add if needed

2. **Parser Confidence Threshold**
   - What we know: Parser returns confidence score 0-1
   - What's unclear: What threshold to use for auto-accept vs. manual review?
   - Recommendation: Show all parsed entries, highlight low confidence ones

3. **LinkedIn Export Format**
   - What we know: LinkedIn has a "Export to LinkedIn" feature but it's limited
   - What's unclear: What format do users typically copy?
   - Recommendation: Test with sample LinkedIn profiles, adjust patterns

## Sources

### Primary (HIGH confidence)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/work-history.controller.ts` - Existing CRUD patterns
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts` - Existing parser logic
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryForm.tsx` - Form patterns
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/dto/create-work-history.dto.ts` - Data model

### Secondary (MEDIUM confidence)
- LinkedIn API documentation (unofficial) - Confirms no public API access
- Resume parsing best practices - Standard regex patterns for job/company/date extraction

### Tertiary (LOW confidence)
- Resume parser libraries (npm) - Could be referenced but not needed

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All packages pre-installed, patterns verified
- Architecture: HIGH - Follows existing codebase patterns
- Pitfalls: HIGH - Based on existing patterns and known limitations

**Research date:** 2026-02-27
**Valid until:** 30 days (stable domain - text parsing patterns well-established)
