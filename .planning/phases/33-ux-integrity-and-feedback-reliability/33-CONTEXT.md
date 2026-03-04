# Phase 33 Context: UX Integrity and Feedback Reliability

## Goal
Users can trust output consistency and action feedback after theming, navigation, and inline creation changes. This phase hardens the Resume Preview, PDF export, and feedback orchestration.

## Decisions

### 1. Preview and PDF Parity
- **Structural Parity**: Align fonts, bullets, and basic spacing as closely as possible between HTML (Preview) and PDF (Export).
- **Font**: Standardize both `ResumePreview` and `ResumePDF` to use **Roboto** for consistent branding.
- **Bullets**: Standardize on the bullet symbol `•` across all sections in both components.
- **Header Layout**: Unify the header layout (Name -> Contact info -> Target Job) and styling between both components.
- **Dates**: Maintain the current `formatDate` output (e.g., "Jan 2024").

### 2. Data Wiring and Metadata
- **Placeholders**: Keep existing placeholders for email (`your.email@example.com`), phone (`(555) 123-4567`), and location/city for this phase.
- **Naming**: Use the internal draft name or "Your Name" placeholder for the header.
- **Continuity**: Ensure that newly created inline bullets are immediately visible and correctly formatted in both the Preview and PDF.

### 3. Feedback and Error Handling
- **Success States**: Use the standard **6-second snackbar** for successful save/export actions.
- **Error States**: Prefer **Inline Alerts** for errors (e.g., save/export failures) over global snackbars to keep context near the action.
- **Loading**: Maintain existing button-based loading states (`Saving...`, `Exporting...`) without adding global overlays.
- **Retry Logic**: Add a **dedicated Retry button** within the error alerts for failed save/export actions to simplify recovery.

### 4. Post-Export Workflow
- **Navigation**: Stay on the `Review & Export` step after a successful export; do not redirect automatically.
- **Next Steps**: Display a clear "Next Steps" list after export (e.g., "Track this application on the Kanban board").
- **State Management**: Maintain the draft state after export; do not clear or archive the draft automatically.
- **Repeatability**: Allow multiple exports from the same draft state.

## Code Context

### Relevant Files
- `client/src/features/resumes/components/ResumePreview.tsx`: HTML preview component.
- `client/src/features/resumes/components/ResumePDF.tsx`: PDF generation component.
- `client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx`: Final workflow step handling save/export/preview.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: Workflow orchestrator.
- `client/src/features/resumes/utils/resumeRenderModel.ts`: Shared logic for preparing resume content.

### Integration Points
- **PDF Generation**: Uses `@react-pdf/renderer` with registered fonts. Parity requires matching styles to the HTML/MUI version.
- **Feedback**: Uses `showSnackbar` from `uiSlice` and MUI `Alert` components.
- **Validation**: Testing must confirm that content created in `Phase 32` (inline bullets) renders identically in both preview and PDF.
