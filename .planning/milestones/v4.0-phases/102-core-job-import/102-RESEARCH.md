# Phase 102: Core Job Import - Research

**Researched:** 2026-03-17
**Domain:** Job description deterministic parsing, text extraction, review UI
**Confidence:** HIGH

## Summary

Phase 102 implements core job import functionality where users paste a job description and get structured fields extracted via deterministic parsing. The implementation uses regex-based extraction for job title, company, location, and remote status, with confidence badges to indicate extraction reliability. Keywords are extracted using the existing `ParserService.extractKeywords()` method. The UI follows established patterns: MUI Dialog with React Hook Form and Zod validation.

**Primary recommendation:** Create a dedicated import modal component (`JobImportModal.tsx`) that follows the existing `JobForm.tsx` pattern, add a server-side extraction endpoint, and use DOMPurify for input sanitization per QUAL-01.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- "Import from Description" button on Jobs page opens modal with textarea
- Modal with editable form shows extracted fields
- Original text preserved below the form for reference
- User clicks "Save Job" to create the job record
- Color-coded badges: Green = High confidence, Yellow = Medium, Red = Low
- Low confidence fields default to empty string (QUAL-03)
- Core fields only: job title, company name, location, remote status (ONSITE/HYBRID/REMOTE)
- Do NOT extract salary range or job type in this phase
- Keywords extraction uses existing `extractKeywords()` from ParserService

### Claude's Discretion
- Exact regex patterns for field extraction
- Specific colors for confidence badges (use MUI Chip variants)
- Modal exact dimensions and layout
- Loading state during extraction

### Deferred Ideas (OUT OF SCOPE)
- Salary range extraction - Phase 103 or later
- Job type (full-time/part-time/contract) - Later phase
- URL import - v2 (JIMP-10)
- Combined Import + Apply flow - v2 (JIMP-11)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| JIMP-01 | User can paste a full job description into a single textarea input | Use MUI TextField with multiline rows |
| JIMP-02 | System extracts structured fields (job title, company name, location, remote status) from pasted text using deterministic parsing | Regex patterns for each field type, confidence scoring |
| JIMP-03 | System extracts keywords and skills from pasted text for resume tailoring | Reuse `ParserService.extractKeywords()` |
| JIMP-04 | Extracted fields are presented in a review UI before saving, with confidence-aware indicators | MUI Chip with success/warning/error variants |
| JIMP-05 | User can edit any extracted field before saving the job | Pre-filled form fields with React Hook Form |
| JIMP-06 | Original job description text is preserved in the job record | Store in `jobDescription` field |
| JIMP-08 | When AI features are disabled, only deterministic parsing is available and works fully | Core feature - always works |
| JIMP-09 | Job import is accessible from the job creation flow via an "Import from Description" option | Button on Jobs page |
| QUAL-01 | Input is sanitized (HTML/special characters stripped) before parsing | Use DOMPurify |
| QUAL-02 | Empty or invalid input shows appropriate error message | Zod validation with error display |
| QUAL-03 | Low-confidence fields (location, salary) default to empty rather than incorrect values | Set empty string when confidence < threshold |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | latest | UI framework | Project standard |
| MUI (Material UI) | ^5.x | UI components | Used throughout project |
| React Hook Form | ^7.x | Form state management | Per project patterns |
| Zod | ^3.x | Schema validation | Per project patterns |
| NestJS | ^10.x | Backend framework | Project standard |
| DOMPurify | ^3.x | HTML sanitization | Industry standard for XSS prevention |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @hookform/resolvers | ^3.x | Zod integration | Always with React Hook Form |
| @mui/material Chip | - | Confidence badges | For color-coded indicators |
| @mui/material CircularProgress | - | Loading state | During extraction |

**Installation:**
```bash
npm install dompurify @types/dompurify
```

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── parser/
│   ├── dto/
│   │   └── extract-job.dto.ts    # New: extraction request DTO
│   ├── parser.controller.ts       # Add new endpoint
│   └── parser.service.ts         # Add extractJobFields() method
│
client/src/
├── features/jobs/
│   ├── components/
│   │   ├── JobImportModal.tsx     # New: import modal component
│   │   └── JobList.tsx            # Add import button
│   └── services/
│       └── jobImport.ts           # New: import API calls
```

### Pattern 1: Import Modal Component
**What:** Modal dialog for pasting job description and reviewing extracted fields
**When to use:** User clicks "Import from Description" button
**Example:**
```typescript
// Source: Adapted from JobForm.tsx patterns
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import { z } from 'zod';
import { extractJobFields } from '@/services/jobImport';

const ImportJobSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  company: z.string().min(1, 'Company is required'),
  location: z.string().optional(),
  remoteStatus: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
});

export default function JobImportModal({ open, onClose, onSave }) {
  const [step, setStep] = useState<'input' | 'review'>('input');
  const [rawText, setRawText] = useState('');
  const [extractedData, setExtractedData] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState('');

  const handleExtract = async () => {
    if (!rawText.trim()) {
      setError('Please paste a job description');
      return;
    }
    setIsExtracting(true);
    setError('');
    try {
      const result = await extractJobFields(rawText);
      setExtractedData(result);
      setStep('review');
    } catch (e) {
      setError('Failed to extract fields. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  // ... form rendering with confidence badges
}
```

### Pattern 2: Server-Side Extraction
**What:** Endpoint that accepts raw text and returns structured fields with confidence scores
**When to use:** Client calls extraction API
**Example:**
```typescript
// Source: New endpoint in parser.controller.ts
interface ExtractedField {
  value: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface ExtractJobFieldsResponse {
  title: ExtractedField;
  company: ExtractedField;
  location: ExtractedField;
  remoteStatus: ExtractedField;
  keywords: KeywordMatch[];
}

// Extract with confidence scoring
function extractJobTitle(text: string): ExtractedField {
  // Pattern 1: "Job Title" or "Position" at start
  const titleMatch = text.match(/^(?:job\s+title|position|role)[:\s]+(.+)$/mi);
  if (titleMatch) return { value: titleMatch[1].trim(), confidence: 'HIGH' };

  // Pattern 2: First line often contains title
  const lines = text.split('\n').filter(l => l.trim());
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    // Check if it looks like a title (not too long, no company indicators)
    if (firstLine.length < 100 && !firstLine.match(/^(we are|at|company)/i)) {
      return { value: firstLine, confidence: 'MEDIUM' };
    }
  }

  return { value: '', confidence: 'LOW' };
}
```

### Anti-Patterns to Avoid
- **Don't validate on server only:** Use Zod on client for immediate feedback (per project patterns)
- **Don't show raw confidence scores:** Convert to HIGH/MEDIUM/LOW with color badges
- **Don't extract salary:** Per requirements, salary formats vary too much - mark as LOW confidence always
- **Don't skip sanitization:** Always sanitize input before parsing (QUAL-01)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTML sanitization | Custom regex stripper | DOMPurify | Handles edge cases, XSS prevention |
| Keyword extraction | Custom NLP | `ParserService.extractKeywords()` | Already exists, tested |
| Job form validation | Custom validators | Zod schema | Project standard |

**Key insight:** The existing `ParserService.extractKeywords()` method already handles keyword extraction from job descriptions. The new work is primarily in:
1. Regex patterns for structured field extraction (title, company, location, remote)
2. Confidence scoring algorithm
3. UI for import modal

## Common Pitfalls

### Pitfall 1: Poor Regex Patterns
**What goes wrong:** Extraction fails on common job description formats
**Why it happens:** Job descriptions vary wildly in format
**How to avoid:** Multiple fallback patterns per field, default to LOW confidence if no match
**Warning signs:** High rate of empty extractions in testing

### Pitfall 2: Missing Sanitization
**What goes wrong:** XSS vulnerabilities or parsing errors from HTML in job descriptions
**Why it happens:** Many job postings include HTML formatting
**How to avoid:** Sanitize with DOMPurify before any parsing (QUAL-01 requirement)
**Warning signs:** Unexpected characters in extracted fields

### Pitfall 3: Confidence Threshold Issues
**What goes wrong:** Users see too many low-confidence fields or incorrect high-confidence badges
**Why it happens:** Thresholds too lenient or too strict
**How to avoid:** Default location and remoteStatus to LOW confidence, require explicit patterns for HIGH
**Warning signs:** User feedback about incorrect extractions

## Code Examples

### Confidence Badge Component
```typescript
// Source: MUI Chip variants
import { Chip } from '@mui/material';

function ConfidenceBadge({ confidence }: { confidence: 'HIGH' | 'MEDIUM' | 'LOW' }) {
  const config = {
    HIGH: { color: 'success', label: 'High' },
    MEDIUM: { color: 'warning', label: 'Medium' },
    LOW: { color: 'error', label: 'Low' },
  };
  const { color, label } = config[confidence];
  return <Chip label={label} color={color} size="small" variant="outlined" />;
}
```

### Server-Side Extraction with Confidence
```typescript
// Source: New method in parser.service.ts
interface ExtractionResult {
  title: { value: string; confidence: 'HIGH' | 'MEDIUM' | 'LOW' };
  company: { value: string; confidence: 'HIGH' | 'MEDIUM' | 'LOW' };
  location: { value: string; confidence: 'HIGH' | 'MEDIUM' | 'LOW' };
  remoteStatus: { value: 'REMOTE' | 'HYBRID' | 'ONSITE' | ''; confidence: 'HIGH' | 'MEDIUM' | 'LOW' };
  keywords: KeywordMatch[];
}

extractJobFields(text: string): ExtractionResult {
  // Sanitize first
  const cleanText = DOMPurify.sanitize(text);

  return {
    title: this.extractTitle(cleanText),
    company: this.extractCompany(cleanText),
    location: this.extractLocation(cleanText),
    remoteStatus: this.extractRemoteStatus(cleanText),
    keywords: this.extractKeywords(cleanText),
  };
}

private extractRemoteStatus(text: string): { value: string; confidence: 'HIGH' | 'MEDIUM' | 'LOW' } {
  const lower = text.toLowerCase();

  // HIGH confidence: explicit mentions
  if (lower.includes('100% remote') || lower.includes('fully remote') || lower.includes('work from anywhere')) {
    return { value: 'REMOTE', confidence: 'HIGH' };
  }
  if (lower.includes('hybrid') || lower.includes('3 days in office')) {
    return { value: 'HYBRID', confidence: 'HIGH' };
  }
  if (lower.includes('onsite') || lower.includes('on-site') || lower.includes('in-office')) {
    return { value: 'ONSITE', confidence: 'HIGH' };
  }

  // MEDIUM confidence: partial matches
  if (lower.includes('remote') && !lower.includes('no remote')) {
    return { value: 'REMOTE', confidence: 'MEDIUM' };
  }

  return { value: '', confidence: 'LOW' };
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual job entry | Deterministic parsing + review | This phase | Faster data entry |
| No confidence feedback | Color-coded confidence badges | This phase | User trust in data |
| Keywords extracted separately | Integrated with job import | This phase | Single flow |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Regex Pattern Coverage**
   - What we know: Multiple patterns needed for each field type
   - What's unclear: Which patterns cover most common job description formats
   - Recommendation: Start with 3-5 patterns per field, add more based on user testing

2. **Confidence Threshold Calibration**
   - What we know: HIGH requires explicit patterns, LOW is default
   - What's unclear: Exact threshold for MEDIUM confidence
   - Recommendation: Default to LOW, promote to MEDIUM when at least 2 weak signals present

3. **Testing Strategy**
   - What we know: Need unit tests for extraction, E2E for flow
   - What's unclear: How many sample job descriptions needed for validation
   - Recommendation: Create fixture with 10-20 diverse job descriptions

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test -- --run client/src/features/jobs` |
| Full suite command | `npm run test -- --run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| JIMP-01 | User can paste job description | unit | `npm run test -- --run client/src/features/jobs/components/JobImportModal.test.tsx` | No - NEW |
| JIMP-02 | Extract structured fields | unit | `npm run test -- --run server/src/parser/parser.service.spec.ts` | No - Add tests |
| JIMP-03 | Extract keywords | unit | Existing - verify works | Yes |
| JIMP-04 | Confidence badges display | unit | `npm run test -- --run client/src/features/jobs/components/JobImportModal.test.tsx` | No - NEW |
| JIMP-05 | User can edit fields | unit | `npm run test -- --run client/src/features/jobs/components/JobImportModal.test.tsx` | No - NEW |
| JIMP-06 | Original text preserved | unit | `npm run test -- --run server/src/parser/parser.service.spec.ts` | No - Add tests |
| JIMP-08 | Works without AI | manual | Verify feature works with AI disabled | N/A |
| JIMP-09 | Import button accessible | e2e | Playwright test | No - NEW |
| QUAL-01 | Input sanitized | unit | `npm run test -- --run server/src/parser/parser.service.spec.ts` | No - Add tests |
| QUAL-02 | Error messages shown | unit | `npm run test -- --run client/src/features/jobs/components/JobImportModal.test.tsx` | No - NEW |
| QUAL-03 | Low confidence = empty | unit | `npm run test -- --run server/src/parser/parser.service.spec.ts` | No - Add tests |

### Sampling Rate
- **Per task commit:** `npm run test -- --run client/src/features/jobs/components/JobImportModal.test.tsx`
- **Per wave merge:** `npm run test -- --run client/src/features/jobs`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/jobs/components/__tests__/JobImportModal.test.tsx` - covers JIMP-01, JIMP-04, JIMP-05, QUAL-02
- [ ] `server/src/parser/__tests__/extract-job-fields.spec.ts` - covers JIMP-02, JIMP-06, QUAL-01, QUAL-03
- [ ] `client/src/services/jobImport.ts` - API calls for extraction
- [ ] Framework install: `npm install dompurify` - for QUAL-01

## Sources

### Primary (HIGH confidence)
- Client JobForm.tsx - Existing form patterns with React Hook Form + Zod
- Server ParserService - Existing keyword extraction
- Feature flags config - AI_ENABLED pattern

### Secondary (MEDIUM confidence)
- DOMPurify documentation - Industry standard sanitization
- MUI Chip component - Confidence badge implementation

### Tertiary (LOW confidence)
- WebSearch for job parsing patterns - Need to validate with testing

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - Uses existing project patterns (React Hook Form, Zod, MUI)
- Architecture: HIGH - Follows established patterns from JobForm.tsx
- Pitfalls: HIGH - Based on project experience and requirements

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (30 days for stable patterns)
