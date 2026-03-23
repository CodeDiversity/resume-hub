# Quick Task 260325: Fix corrupted cover letter output

**Completed:** 2026-03-23

## Task
Fix corrupted cover letter output - literal \n and \f characters appearing instead of proper newlines.

## Root Cause
When AI generates content, it may return:
- Literal `\n` (backslash followed by n) instead of actual newlines
- Control characters like `\f` (form feed) that corrupt text rendering

The parsing code wasn't cleaning these before returning.

## Fix Applied
Added `cleanText` and `cleanContent` helper methods in `cover-letter-ai.service.ts`:

```typescript
private cleanText(text: string): string {
  return text
    // Handle literal \n (backslash followed by n) -> actual newline
    .replace(/\\n/g, '\n')
    // Handle literal \r -> actual carriage return (then normalize)
    .replace(/\\r/g, '\r')
    // Remove form feed and other control characters (except \n and \r)
    .replace(/[\f\x00-\x09\x0B\x0E-\x1F\x7F]/g, '')
    // Normalize Windows line endings
    .replace(/\r\n/g, '\n')
    // Normalize old Mac line endings
    .replace(/\r/g, '\n');
}

private cleanContent(content): { ... } {
  return {
    salutation: this.cleanText(content.salutation),
    opening: this.cleanText(content.opening),
    body: content.body.map((b) => this.cleanText(b)),
    closing: this.cleanText(content.closing),
    signature: this.cleanText(content.signature),
  };
}
```

Applied `cleanContent` to:
1. Parsed AI response content (in `parseDraftResponse`)
2. Fallback content (when AI fails or parsing fails)

## Verification
- All 36 server test suites pass (336 tests)

## Files Modified
- `server/src/cover-letter-ai/cover-letter-ai.service.ts`
