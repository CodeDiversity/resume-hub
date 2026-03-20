# Pitfalls Research: One-Paste Job Import

**Domain:** Job Description Parsing and Import Feature
**Researched:** 2026-03-17
**Confidence:** HIGH

## Overview

Feature 93 adds one-paste job import to Resume Hub. Users paste a full job description and the system extracts company, title, location, salary, and keywords for resume tailoring. The feature must work with deterministic parsing by default and optionally use AI behind the existing feature flag.

This research identifies pitfalls specific to job description parsing, field extraction, and integration with existing application forms.

---

## Critical Pitfalls

### Pitfall 1: False Confidence in Extracted Fields

**What goes wrong:**
The parser extracts fields with high confidence but gets them wrong. "Google" could be the company, the hiring manager, or just a comparison ("like Google"). The system pre-fills incorrect data and users don't notice until later.

**Why it happens:**
Job descriptions are unstructured text. Company names, job titles, and locations appear in many formats with no standard schema. Deterministic regex patterns match superficially similar text without understanding context.

**Consequences:**
- User submits application with wrong company name
- Resume tailoring uses wrong keywords
- Trust erosion — users disable the feature

**Prevention:**
1. Always show confidence indicators (high/medium/low) next to each extracted field
2. Require user confirmation for extracted values, don't auto-submit
3. Add "Not found" or "Review needed" states, not just extracted values
4. Log extraction accuracy to improve patterns over time

```typescript
interface ExtractedField<T> {
  value: T | null;
  confidence: 'high' | 'medium' | 'low';
  source: string; // e.g., "line 3", "header section"
}
```

**Warning signs:**
- All extracted fields show "high" confidence
- No "unknown" or "not found" states handled
- Users report "it got it wrong" without knowing which fields

**Phase to address:** Phase 2 — Deterministic Parsing Implementation

---

### Pitfall 2: Not Sanitizing HTML/Formatting from Pasted Text

**What goes wrong:**
Users copy from job boards (LinkedIn, Indeed) which include HTML, rich text formatting, or special characters. The parser chokes on `<br>`, `&nbsp;`, bullet characters, or Unicode artifacts. Extracted fields contain HTML fragments or garbled text.

**Why it happens:**
Copy-paste transfers rich text, not plain text. Job boards use complex HTML structures. Parsers assume clean plain text input.

**Consequences:**
- Extracted company name includes `<a href="...">` tags
- Skills list contains HTML entities like `&amp;`
- Display errors when rendered in forms

**Prevention:**
1. Sanitize input on paste — strip HTML, normalize whitespace, remove control characters
2. Handle common job board formats specifically (LinkedIn, Indeed have known structures)
3. Test with real pastes from major job boards, not just hand-crafted test data

```typescript
function sanitizeJobDescription(input: string): string {
  return input
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .replace(/&[a-z]+;/gi, ' ') // Replace HTML entities
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}
```

**Warning signs:**
- Tests use only plain text job descriptions
- No handling of bullet characters (•, -, *)
- Special characters render incorrectly in form

**Phase to address:** Phase 1 — Import Entry Point

---

### Pitfall 3: Overwriting User-Entered Data Without Warning

**What goes wrong:**
User already filled in part of the job/application form, then uses the import feature. The import overwrites their existing entries without confirmation. User loses manually entered data.

**Why it happens:**
Import flow assumes empty form. Doesn't check for existing values before pre-filling. No merge strategy implemented.

**Consequences:**
- User loses carefully researched salary info
- Manually entered notes disappear
- Frustrated users avoid the feature

**Prevention:**
1. Detect existing form data before importing
2. Show merge dialog: "Keep existing", "Replace with imported", "Review each field"
3. Clearly highlight fields that will be overwritten
4. Provide undo/rollback after import

```typescript
interface ImportConflict {
  field: string;
  existingValue: string;
  importedValue: string;
  resolution: 'keep' | 'replace' | 'review';
}
```

**Warning signs:**
- Import tested only on fresh/empty forms
- No warning dialogs implemented
- Users report lost data after import

**Phase to address:** Phase 4 — Form Prefill with Fallbacks

---

### Pitfall 4: No Graceful Fallback When Parsing Fails

**What goes wrong:**
User pastes a job description in an unusual format. Parser extracts nothing useful. The UI shows generic error or empty state with no guidance. User thinks feature is broken.

**Why it happens:**
Error handling treats "no extraction" as success (empty fields). No differentiation between "nothing to extract" and "couldn't parse." No helpful error messages.

**Consequences:**
- Users abandon feature for unusual job postings
- Perceived as unreliable

**Prevention:**
1. Differentiate "extraction failed" from "field not found"
2. Show partial results — if title extracted but not company, show what's available
3. Provide tips: "Try pasting the job title and company from the header"
4. Allow manual entry after failed import without losing pasted text

**Warning signs:**
- All failures show same error message
- No partial extraction displayed
- No helpful guidance for retry

**Phase to address:** Phase 2 — Deterministic Parsing

---

### Pitfall 5: Skills Extraction Mismatch with User Profile

**What goes wrong:**
Parser extracts "React" and "TypeScript" as required skills, but user's profile has "ReactJS" and "TS" with different naming. Resume tailoring can't match. Keywords don't sync with user's skill list.

**Why it happens:**
No normalization between extracted skills and user skill taxonomy. Case differences, abbreviations, and synonyms break matching.

**Consequences:**
- Resume tailoring shows "no matching keywords" despite having relevant skills
- User has to manually map extracted skills to their profile

**Prevention:**
1. Create skill normalization map (React → ReactJS, TS → TypeScript)
2. Allow user to map extracted skills to their existing profile
3. Show extracted skills with normalized suggestions
4. Store original extracted skills separately for future improvement

```typescript
const SKILL_ALIASES: Record<string, string[]> = {
  'react': ['reactjs', 'react.js'],
  'typescript': ['ts', 'ts/js'],
  'javascript': ['js', 'ecmascript'],
};
```

**Warning signs:**
- Resume tailoring always shows zero matches after import
- User skills and extracted skills never overlap
- No skill mapping UI exists

**Phase to address:** Phase 3 — Keyword/Skill Extraction

---

## Moderate Pitfalls

### Pitfall 6: Location and Salary Extraction Are Unreliable

**What goes wrong:**
Parser fails to extract location (remote/hybrid/onsite variations) or salary (ranges, negotiable, bonuses). User expects these fields and is disappointed when empty.

**Why it happens:**
Locations have too many formats ("Remote", "San Francisco, CA", "Greater NYC", "Hybrid - Austin"). Salaries appear as "$120k-$150k", "DOE", "competitive", or hidden in benefits sections.

**Prevention:**
1. Acknowledge these are "best effort" fields
2. Flag confidence as "low" by default
3. Provide common location format suggestions
4. Extract salary range as text, not structured (let user convert)

**Warning signs:**
- Parser tested on clean salary lines only
- No handling of "remote", "hybrid", "onsite"
- Regex patterns fail on common formats

**Phase to address:** Phase 2 — Deterministic Parsing

---

### Pitfall 7: Multi-Job Paste Handling Missing

**What goes wrong:**
User pastes an entire job listing page with multiple positions. Parser extracts garbage — mixing titles, companies, and requirements. No detection that multiple jobs exist.

**Why it happens:**
No validation for paste length or structure. Parser assumes single job. No warning for suspiciously long input.

**Prevention:**
1. Warn if paste exceeds reasonable job description length (>5000 chars)
2. Detect multiple job markers ("Position 1:", "Role #2")
3. Show "Multiple jobs detected — import first position only?"

**Warning signs:**
- No input length validation
- Very long pastes don't produce errors
- No multi-job detection logic

**Phase to address:** Phase 1 — Import Entry Point

---

### Pitfall 8: Form Field Mapping Doesn't Match Existing Forms

**What goes wrong:**
Import extracts data but form fields have different names or structure. Prefill fails silently or maps to wrong fields. Required fields aren't satisfied.

**Why it happens:**
Import feature built independently from job/application form schemas. No shared field definitions. Mismatch between extracted keys and form field keys.

**Prevention:**
1. Define shared field schema between import and forms
2. Map each extracted field explicitly to form fields
3. Log unmapped extractions for debugging
4. Test import with real form in different states

**Warning signs:**
- Import tested in isolation, not end-to-end with forms
- Field names don't match between components
- No validation that required fields are filled

**Phase to address:** Phase 4 — Form Prefill Implementation

---

### Pitfall 9: AI Mode vs Deterministic Mode Confusion

**What goes wrong:**
Feature flag is off but users expect AI extraction. Feature flag is on but AI doesn't improve results. Users don't understand why results differ between modes.

**Why it happens:**
No UI indication of which mode is active. Deterministic results look "broken" compared to AI. No explanation of what each mode does.

**Prevention:**
1. Show clear indicator: "Basic extraction" vs "AI-enhanced extraction"
2. Document what deterministic parsing handles vs where AI helps
3. When AI is disabled, show deterministic results with explanation
4. Don't promise AI quality when flag is off

**Warning signs:**
- No mode indicator in UI
- Users expect AI results when flag is off
- Deterministic results not shown as fallback

**Phase to address:** Phase 3 — AI-Assisted Extraction

---

### Pitfall 10: No Test Coverage for Edge Cases

**What goes wrong:**
Parser works on sample job descriptions but fails on real edge cases. Tests only cover happy path. Real users encounter crashes or empty results.

**Why it happens:**
Test suite uses clean, well-formatted job descriptions. No edge case testing (empty paste, non-English, garbage text, binary data).

**Prevention:**
Test these edge cases:
- Empty paste
- Whitespace-only paste
- Non-English text
- Binary/garbage characters
- Very short text (<20 chars)
- Very long text (>10000 chars)
- HTML source code pasted
- JSON/API response pasted

**Warning signs:**
- All tests use realistic-looking job descriptions
- No tests for invalid input
- Error handling not verified

**Phase to address:** Phase 5 — Validation and Tests

---

## Minor Pitfalls

### Pitfall 11: Paste Event Interferes with Normal Form Behavior

**What goes wrong:**
User tries to paste into individual fields but paste triggers import dialog. Normal form behavior broken. User can't use standard paste shortcuts.

**Why it happens:**
Paste event listener on wrong element or too broad. Captures all pastes instead of only the import textarea.

**Prevention:**
1. Only listen for paste on dedicated import textarea
2. Don't intercept paste on other form fields
3. Provide explicit "Import" button, not auto-trigger

**Warning signs:**
- Global paste handler
- No dedicated import textarea
- Ctrl+V always triggers import

**Phase to address:** Phase 1 — Import Entry Point

---

### Pitfall 12: Import Doesn't Preserve Original Paste for Reuse

**What goes wrong:**
User imports job description, makes changes, then realizes they need to re-parse. Original paste is lost. User must re-copy from source.

**Why it happens:**
Original text not stored after parsing. Each import is a fresh operation.

**Prevention:**
1. Store original pasted text with the job/application record
2. Allow re-parsing with same or different mode
3. Show "Reparse" option in edit view

**Warning signs:**
- No storage of original job description
- Can't re-parse after initial import
- User must re-copy from source

**Phase to address:** Phase 4 — Form Prefill Implementation

---

### Pitfall 13: No Undo/Redo After Import

**What goes wrong:**
User imports, sees wrong values, wants to revert. No undo. User loses imported data. Frustrating UX.

**Prevention:**
1. Implement undo stack for form changes
2. Show "Revert import" option
3. Keep extracted data available for reference

**Warning signs:**
- No undo functionality in form
- Users can't recover from bad import

**Phase to address:** Phase 4 — Form Prefill Implementation

---

## Phase-Specific Warning Signs

| Phase | Likely Pitfall | Prevention Approach |
|-------|----------------|---------------------|
| 1: Import Entry Point | HTML in paste, paste event conflicts, multi-job paste | Sanitize input, dedicated textarea, length validation |
| 2: Deterministic Parsing | False confidence, location/salary failures | Confidence indicators, best-effort labeling |
| 3: AI Extraction | Mode confusion, skills mismatch | Clear mode indicator, skill normalization |
| 4: Form Prefill | Overwriting user data, field mapping | Merge dialog, shared schema, unmapped field logging |
| 5: Validation/Tests | Edge cases missing | Comprehensive test suite with invalid inputs |

---

## Integration Pitfalls with Existing Application Forms

| Integration Issue | What Happens | Prevention |
|------------------|--------------|-------------|
| Form field mismatch | Import maps to wrong field | Shared schema, explicit mapping |
| Required fields not satisfied | Form won't submit after import | Post-import validation |
| Form validation rejects import | Import values fail validation | Sanitize to match form schema |
| User loses form state | Import clears manual changes | Detect existing data, merge dialog |
| Form submit clears import data | Data lost on submit | Store import data separately |

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| False confidence | MEDIUM | Add confidence indicators, require confirmation |
| HTML in paste | LOW | Add sanitization function, re-test |
| Data overwrite | HIGH | Add merge dialog, rollback capability |
| Skills mismatch | MEDIUM | Build normalization map, add mapping UI |
| Field mapping | MEDIUM | Audit form schema, add logging |
| Edge case crashes | LOW | Add error boundaries, comprehensive tests |

---

## Sources

- Job description parsing patterns from common ATS systems (Lever, Greenhouse)
- Skill extraction approaches from resume parsing literature
- Confidence scoring practices from information extraction research

---

*Pitfalls research for: One-Paste Job Import (Feature 93)*
*Researched: 2026-03-17*
