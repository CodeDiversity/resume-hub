---
phase: quick
plan: 30
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
  - client/src/features/resumes/components/templates/ClassicHtml.tsx
  - client/src/features/resumes/components/templates/ModernHtml.tsx
  - client/src/features/resumes/components/templates/MinimalHtml.tsx
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - Bullet points in PDF have sufficient horizontal spacing from bullet character
    - Bullet points in HTML templates have sufficient vertical spacing between them
  artifacts:
    - path: client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
      provides: Proper horizontal spacing for PDF bullets
    - path: client/src/features/resumes/components/templates/ClassicHtml.tsx
      provides: Vertical spacing for classic template bullets
    - path: client/src/features/resumes/components/templates/ModernHtml.tsx
      provides: Vertical spacing for modern template bullets
    - path: client/src/features/resumes/components/templates/MinimalHtml.tsx
      provides: Vertical spacing for minimal template bullets
  key_links: []
---

<objective>
Fix overlapping or cramped bullets in resume PDF and preview templates.

Purpose: Improve readability and visual spacing of bullet lists across all resume output formats.
Output: Updated styling for bullet lists in PDF and HTML templates.
</objective>

<context>
@client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
@client/src/features/resumes/components/templates/ClassicHtml.tsx
@client/src/features/resumes/components/templates/ModernHtml.tsx
@client/src/features/resumes/components/templates/MinimalHtml.tsx

Users have reported that bullet points are too close together vertically in the preview (HTML) and the bullet character is too close to the text in the PDF.
</context>

<tasks>

<task type="auto">
  <name>Increase PDF bullet horizontal spacing</name>
  <files>client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</files>
  <action>
Increase the padding between the bullet character and the text in the PDFBulletList component.
Update the View wrapping the Text from `paddingLeft: 2` to `paddingLeft: 4`.
  </action>
  <verify>
    <automated>grep "paddingLeft: 4" client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</automated>
  </verify>
  <done>PDF bullet text has 4px padding from the bullet area</done>
</task>

<task type="auto">
  <name>Add/Increase vertical spacing in HTML templates</name>
  <files>
    client/src/features/resumes/components/templates/ClassicHtml.tsx
    client/src/features/resumes/components/templates/ModernHtml.tsx
    client/src/features/resumes/components/templates/MinimalHtml.tsx
  </files>
  <action>
Update the `bullet` style in each HTML template to ensure consistent vertical spacing between list items.

1. **ClassicHtml.tsx**: Change `bullet.marginBottom` from '4px' to '8px'.
2. **ModernHtml.tsx**: Add `marginBottom: '8px'` to the `bullet` style.
3. **MinimalHtml.tsx**: Change `bullet.marginBottom` from '6px' to '8px'.
  </action>
  <verify>
    <automated>grep "marginBottom: '8px'" client/src/features/resumes/components/templates/ClassicHtml.tsx client/src/features/resumes/components/templates/ModernHtml.tsx client/src/features/resumes/components/templates/MinimalHtml.tsx</automated>
  </verify>
  <done>All three HTML templates have 8px vertical spacing between bullets</done>
</task>

</tasks>

<verification>
Check the visual spacing in the resume builder preview and the generated PDF.
</verification>

<success_criteria>
- PDF bullets have clearly visible horizontal separation.
- HTML preview bullets have clearly visible vertical separation.
</success_criteria>

<output>
After completion, create `.planning/quick/30-fix-overlapping-bullets/30-SUMMARY.md`
</output>
