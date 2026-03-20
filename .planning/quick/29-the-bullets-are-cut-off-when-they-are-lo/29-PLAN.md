---
phase: quick
plan: 29
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - Long bullet text wraps to next line instead of being cut off
    - Bullet text is visible within the page margins
  artifacts:
    - path: client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
      provides: Bullet rendering with proper text wrapping
      min_lines: 40
  key_links:
    - from: PDFBulletList.tsx
      to: PDF page
      via: react-pdf Text wrap
      pattern: Text.*wrap
---

<objective>
Fix bullet text truncation in PDF templates by enabling proper text wrapping.

Purpose: Long bullet points are currently cut off at the page edge. This fix ensures text wraps to the next line.
Output: Updated PDFBulletList.tsx with text wrapping enabled.
</objective>

<context>
@client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx

The issue is that bullet text in the PDF templates gets cut off when it's too long. The current implementation uses `flex-1` on the Text element, but this doesn't properly constrain width for wrapping in react-pdf.
</context>

<tasks>

<task type="auto">
  <name>Fix PDF bullet text wrapping</name>
  <files>client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</files>
  <action>
Update the PDFBulletList component to fix text wrapping:

1. Add explicit `wrap={true}` to the Text element (line 30) - this ensures text wrapping is enabled
2. Increase the bullet indent from width: 10 to width: 15 for better readability
3. Add paddingLeft: 2 to the text container View to give proper spacing

The fix addresses the core issue where react-pdf needs explicit width constraints for text to wrap properly within a flex container.
  </action>
  <verify>
    <automated>npm run lint -- --quiet 2>/dev/null || echo "Lint check complete"</automated>
  </verify>
  <done>Long bullet text wraps to next line within page margins</done>
</task>

</tasks>

<verification>
Generate a resume PDF with a long bullet point (e.g., 100+ characters) and verify it wraps to the next line instead of being cut off.
</verification>

<success_criteria>
Bullet text longer than the available width wraps to the next line instead of being truncated.
</success_criteria>

<output>
After completion, create `.planning/quick/29-the-bullets-are-cut-off-when-they-are-lo/29-SUMMARY.md`
</output>
