# Phase 87 Validation: Builder Contact Editing and Preview

## Objective
Verify that users can edit resume-specific contact header information (Full Name, Title, Email, etc.) in the builder and see these changes reflected in the preview, adhering to the "frozen copy" model where the resume owns its own contact data.

## Success Criteria Verification

### 1. Contact Header Editing UI
- [ ] Dedicated "Contact Header" step exists in the builder workflow (Step 2).
- [ ] Fields present: Full Name, Professional Title, Email, Phone, LinkedIn, Website, Location.
- [ ] Optional fields (Title, Phone, LinkedIn, Website, Location) are clearly marked.
- [ ] Email validation correctly identifies invalid formats.

### 2. Data Persistence & Normalization
- [ ] "OnBlur" normalization works for Phone, LinkedIn, and Website fields.
- [ ] Changing values in the "Contact Header" step updates the Redux draft state.
- [ ] Moving between steps or clicking "Save" persists the header data to the backend.
- [ ] Refreshing the page with a saved resume reload the custom header values.

### 3. Builder Preview Accuracy (HTML)
- [ ] HTML preview shows the `headerDisplayName` as the primary name.
- [ ] HTML preview shows the `headerTitle` if provided.
- [ ] "Hide if blank" rule: Empty contact fields (e.g., LinkedIn) are not rendered in the preview.
- [ ] No fallback: If `headerDisplayName` is blank, it doesn't fall back to `resume.name`.

### 4. PDF Export Accuracy
- [ ] Exported PDF renders the exact same contact information as the builder preview.
- [ ] "Hide if blank" rule: Empty contact fields are omitted from the PDF output.
- [ ] Contact links (LinkedIn, Website) are clickable in the generated PDF.

## Automated Verification
- [ ] `npm test client/src/features/resumes/components/build-resume/steps/__tests__/ContactHeaderStep.test.tsx`
- [ ] `npm test client/src/features/resumes/components/templates/__tests__/Templates.test.tsx`
- [ ] `npm test client/src/features/resumes/redux/builderSlice.test.ts`
- [ ] `npm test client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx`

## Manual UAT
1. Open a resume in the builder.
2. Navigate to Step 2: "Contact Header".
3. Update "Full Name" and "Professional Title".
4. Add a LinkedIn URL and a Website URL.
5. Verify "onBlur" normalization (e.g., add LinkedIn without `https://` and see it fixed).
6. Check the Preview Pane: verify name, title, and links are visible.
7. Clear the "Professional Title" field: verify it disappears from the Preview.
8. Save the resume and export to PDF: verify PDF matches the preview exactly.
