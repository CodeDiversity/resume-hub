# Phase 33: UX Integrity and Feedback Reliability - Research

**Researched:** 2026-03-03
**Domain:** UI/UX Feedback, PDF/HTML Consistency, React, Material UI
**Confidence:** HIGH

## Summary

This research focuses on achieving high-fidelity parity between the HTML resume preview and the generated PDF export, while also hardening the user feedback loop through standard Material UI (MUI) patterns. The primary challenge is aligning `@react-pdf/renderer` styles with MUI components and ensuring consistent font rendering (Roboto) across both environments.

**Primary recommendation:** Use the MUI `Alert` `action` prop for retry logic and standardize Roboto font registration using direct `.ttf` links to avoid PDF layout shifts and font-weight mismatches.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Structural Parity**: Align fonts, bullets, and basic spacing as closely as possible between HTML (Preview) and PDF (Export).
- **Font**: Standardize both `ResumePreview` and `ResumePDF` to use **Roboto** for consistent branding.
- **Bullets**: Standardize on the bullet symbol `•` across all sections in both components.
- **Header Layout**: Unify the header layout (Name -> Contact info -> Target Job) and styling between both components.
- **Dates**: Maintain the current `formatDate` output (e.g., "Jan 2024").
- **Placeholders**: Keep existing placeholders for email (`your.email@example.com`), phone (`(555) 123-4567`), and location/city for this phase.
- **Success States**: Use the standard **6-second snackbar** for successful save/export actions.
- **Error States**: Prefer **Inline Alerts** for errors (e.g., save/export failures) over global snackbars to keep context near the action.
- **Loading**: Maintain existing button-based loading states (`Saving...`, `Exporting...`) without adding global overlays.
- **Retry Logic**: Add a **dedicated Retry button** within the error alerts for failed save/export actions to simplify recovery.
- **Post-Export Workflow**: Stay on the `Review & Export` step after a successful export; do not redirect automatically.
- **Next Steps**: Display a clear "Next Steps" list after export (e.g., "Track this application on the Kanban board").
- **State Management**: Maintain the draft state after export; do not clear or archive the draft automatically.

### Claude's Discretion
- **"Next Steps" Implementation**: Recommended to use an informative `Alert` or a dedicated "Success View" Box in `ReviewExportStep` after successful export.
- **Style Centralization**: Recommended to use a shared style configuration for colors and spacing to ensure PDF/HTML parity.

### Deferred Ideas (OUT OF SCOPE)
- **Automatic redirection** after export.
- **Archiving drafts** automatically after export.
- **Global loading overlays**.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| UXI-01 | Output consistency (Preview and PDF Parity) | Alignment of Roboto fonts, bullet symbols (`•`), and header layouts. Use of shared render model. |
| UXI-02 | Reliable user feedback | Implementation of 6s snackbars for success, inline Alerts with Retry `action` for errors, and post-export "Next Steps". |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@react-pdf/renderer` | ^3.0.0 | PDF generation | SOTA for React-based PDF rendering using a familiar component model. |
| `@mui/material` | ^6.0.0 | UI Framework | Current project standard for accessible, themed UI components. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `pdf-img-convert` | ^1.0.0 | Testing | Used in Playwright tests to convert PDF pages to images for visual regression. |
| `pdf-parse` | ^1.1.0 | Testing | Used to extract text from generated PDFs for content validation. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `react-pdf` (rendered on client) | `puppeteer` (server-side) | Server-side is more consistent but requires a Node.js environment and is slower for previews. |

**Installation:**
```bash
npm install @react-pdf/renderer pdf-img-convert pdf-parse
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── components/
│   ├── ResumePreview.tsx       # HTML Preview (MUI)
│   ├── ResumePDF.tsx           # PDF Export (@react-pdf/renderer)
│   └── build-resume/steps/
│       └── ReviewExportStep.tsx # Feedback orchestration
├── utils/
│   ├── resumeRenderModel.ts    # Shared data preparation (EXISTING)
│   └── resumeStyles.ts         # Shared style constants (spacing, colors)
└── tests/
    └── pdf-parity.spec.ts      # Visual regression and text extraction tests
```

### Pattern 1: Retry Logic in MUI Alert
**What:** Use the `action` prop of MUI `Alert` to provide a "Retry" button.
**When to use:** When an asynchronous action (save/export) fails.
**Example:**
```typescript
<Alert
  severity="error"
  action={
    <Button color="inherit" size="small" onClick={handleRetry}>
      RETRY
    </Button>
  }
>
  {error.message}
</Alert>
```

### Anti-Patterns to Avoid
- **Faking Bold Fonts**: `@react-pdf/renderer` cannot "fake" bold text (synthesized bold). If you don't register the Bold weight, `fontWeight: 'bold'` will have no effect or use a fallback font.
- **Google Fonts CSS Links**: Do not use `https://fonts.googleapis.com/css2?family=Roboto`. `react-pdf` requires direct `.ttf` links.
- **Relative Spacing in PDF**: Avoid `em` units in PDF styles as they can be unpredictable. Use absolute `pt` or `px` (where 1px = 1pt in react-pdf).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| PDF Generation | Custom Canvas/SVG | `@react-pdf/renderer` | Handles layout, font embedding, and pagination complexity. |
| Retry UI | Custom Button/Alert wrap | MUI `Alert` `action` prop | Built-in support for consistent alignment and accessibility. |
| Visual PDF Testing | Custom pixel comparison | Playwright `toMatchSnapshot` | Native support for thresholding and baseline management. |

## Common Pitfalls

### Pitfall 1: Font Registration Race Condition
**What goes wrong:** PDF renders with default Helvetica because Roboto hasn't loaded yet.
**Why it happens:** `Font.register` is called inside a component that renders immediately.
**How to avoid:** Register fonts globally or in a dedicated utility file imported at the app root.

### Pitfall 2: Bullet Symbol Rendering
**What goes wrong:** The `•` symbol renders as a question mark or box in the PDF.
**Why it happens:** The registered font does not include the bullet glyph.
**How to avoid:** Use Roboto (which supports `•`) and ensure the character is passed as the Unicode literal `•` or `\u2022`.

### Pitfall 3: PDF/HTML Layout Divergence
**What goes wrong:** Header looks perfect in Preview but shifts in PDF.
**Why it happens:** MUI `Box` with `textAlign: center` and Flexbox behaves slightly differently than `@react-pdf/renderer`'s Yoga layout engine.
**How to avoid:** Use explicit widths and `justifyContent` in PDF styles; avoid relying on implicit container behavior.

## Code Examples

### Proper Roboto Registration (@react-pdf/renderer)
```typescript
// Source: Official docs and community best practices
Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOkCnqEu92Fr1Mu51xIIzIXKMny.ttf', fontWeight: 'normal', fontStyle: 'italic' },
  ],
});
```

### Post-Export "Next Steps" (ReviewExportStep.tsx)
```typescript
{exportSuccess && (
  <Alert 
    severity="success" 
    variant="outlined" 
    sx={{ mt: 2, bgcolor: 'semantic.surface.sunken' }}
  >
    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
      Resume Exported Successfully!
    </Typography>
    <Box component="ul" sx={{ pl: 2, m: 0 }}>
      <li>Track this application on the <Link to="/applications">Kanban board</Link>.</li>
      <li>Review your resume draft on the <Link to="/dashboard">Dashboard</Link>.</li>
      <li>Add more highlights to your <Link to="/work-history">Work History</Link>.</li>
    </Box>
  </Alert>
)}
```

### PDF Visual Regression Test (Playwright)
```typescript
// Source: Community SOTA for PDF testing
import pdfImgConvert from 'pdf-img-convert';

test('Resume PDF matches baseline visual snapshot', async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('.workflow-review-export'),
  ]);
  const pdfPath = await download.path();
  const images = await pdfImgConvert.convert(pdfPath);
  
  for (let i = 0; i < images.length; i++) {
    expect(images[i]).toMatchSnapshot(`resume-page-${i}.png`, { 
      threshold: 0.2 
    });
  }
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Standard fonts (Helvetica) | Custom brand fonts (Roboto) | v2.2 Milestone | Better brand consistency and professional look. |
| Global snackbar for errors | Inline Alerts with Retry | v2.2 Milestone | Context-aware error recovery; less UI noise. |
| Automatic redirection | Success Views (Next Steps) | v2.2 Milestone | Reduced cognitive load; allows multiple exports/saves. |

## Open Questions

1. **Local vs Remote Fonts?**
   - What we know: Remote links to `fonts.gstatic.com` work but can be slow or blocked.
   - What's unclear: Should we host fonts locally in `/public` to ensure offline availability?
   - Recommendation: Start with remote links for speed of implementation, but move to `/public` if CORS or latency issues arise.

## Sources

### Primary (HIGH confidence)
- `@react-pdf/renderer` documentation - Font registration and styling.
- Material UI (MUI) documentation - Alert `action` prop and Snackbar orchestration.
- MDN - Unicode bullet symbols (`\u2022`).

### Secondary (MEDIUM confidence)
- Playwright PDF testing community guides - Visual regression strategies.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Libraries are mature and standard.
- Architecture: HIGH - Shared render model and MUI patterns are well-understood.
- Pitfalls: HIGH - Font registration and parity issues are well-documented.

**Research date:** 2026-03-03
**Valid until:** 2026-04-02
