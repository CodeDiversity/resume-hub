# Phase 73 Research: Selection & Preview UI

## Standard Stack

- Use the existing React 19 + Redux Toolkit builder flow as the source of truth. Extend `ResumeBuilderDraft` with a `styling` object instead of creating review-step-local state. This keeps preview, save, export, reset, and unsaved-warning behavior on one state path. Confidence: High.
- Use the existing shared contract in `shared/src/resume-template-config.ts` for defaults, validation, and reset baseline: `DEFAULT_TEMPLATE_CONFIG`, `ALLOWED_TEMPLATE_IDS`, `ALLOWED_FONT_FAMILIES`, and `normalizeTemplateConfig()`. Do not create client-only styling enums. Confidence: High.
- Use the existing `ResumePDF` + `templateRegistry` pipeline for preview as well as export. The current `ResumePreview` HTML renderer is already a divergent implementation and should not become the live template preview surface. Confidence: High.
- Use `@react-pdf/renderer` web APIs for preview generation. The official docs support in-browser viewing via `PDFViewer`, and the React-pdf v2 announcement documents `usePDF` as the API that gives finer control over when a document re-renders. In this repo, prefer `usePDF` over a permanently mounted `PDFViewer` so preview refresh is explicit and easier to test. Confidence: High.
- Use MUI 7 layout primitives already in the repo for the responsive shell. Use [`useMediaQuery`](https://mui.com/material-ui/react-use-media-query/) to switch between desktop and mobile layouts, and use a temporary top or right [`Drawer`](https://mui.com/material-ui/react-drawer/) for the mobile preview sheet. Confidence: High.
- Use React Router's [`useBlocker`](https://reactrouter.com/api/hooks/useBlocker) plus `beforeunload` for unsaved-style navigation protection. React Router documents that `useBlocker` only covers in-app SPA navigation and `beforeunload` is still needed for hard reloads/document navigations. Confidence: High.
- Fix the font stack before shipping the UI. The shared allowed list is `Roboto`, `Open Sans`, `Lato`, and `Arial`, but `client/src/features/resumes/components/resume-pdf/utils/tailwind.ts` registers `Roboto` and `Lora`, and `ModernTemplate.tsx` defaults to `Lora`. React-pdf's font docs require custom families to be registered, and only a small built-in base set is guaranteed. Confidence: High.

Primary sources:
- React-pdf components/docs: <https://react-pdf.org/> and v4 docs index <https://v4.react-pdf.org/>
- React-pdf `usePDF` announcement: <https://react-pdf.org/blog/announcing-react-pdf-v2>
- React-pdf fonts docs: <https://react-pdf.org/fonts#register>
- MUI `useMediaQuery`: <https://mui.com/material-ui/react-use-media-query/>
- MUI `Drawer`: <https://mui.com/material-ui/react-drawer/>
- React Router `useBlocker`: <https://reactrouter.com/api/hooks/useBlocker>

## Architecture Patterns

- Add `styling` to the builder draft and Redux slice.
  - Shape: `{ templateId, themeColor, fontFamily }`.
  - Initialize it from `normalizeTemplateConfig(resume ?? DEFAULT_TEMPLATE_CONFIG)` in `toInitialDraft`.
  - Thread update actions through `useResumeBuilderDraft` and `builderSlice`.
  - Confidence: High.

- Make `ReviewExportStep` the composition shell, not the state owner.
  - Keep `BuildResumeWorkflow` responsible for state, preview-open state, save/export handlers, and unsaved tracking.
  - Pass `styling`, `onTemplateChange`, `onThemeColorChange`, `onFontFamilyChange`, `onResetStyling`, `stylingDirty`, and preview props into `ReviewExportStep`.
  - Confidence: High.

- Split the UI into three focused components inside the review/export area.
  - `TemplateGallery`: small set of cards generated from `ALLOWED_TEMPLATE_IDS`.
  - `ResumeStyleControls`: swatches + custom hex input + font dropdown.
  - `ResumePdfPreviewPane`: desktop pane and mobile drawer content, both backed by the same PDF preview URL.
  - Confidence: High.

- Reuse the export document for preview.
  - Build one memoized `previewDocument` with the same inputs passed to `exportResume`.
  - Add `templateId={draft.styling.templateId}`, `themeColor={draft.styling.themeColor}`, and `fontFamily={draft.styling.fontFamily}` to both preview and export code paths.
  - Render preview from the generated PDF URL in an `iframe`/`object` container. This preserves template parity because there is only one renderer.
  - Confidence: High.

- Keep preview recomputation controlled.
  - Use `usePDF({ document: previewDocument })` inside `ResumePdfPreviewPane`.
  - Trigger updates from a `useEffect` keyed to the memoized document inputs.
  - Scope the always-visible live preview to the `review-export` step only. Do not regenerate PDFs while the user is editing earlier builder steps.
  - Confidence: High.

- Treat save baseline and reset baseline as different things.
  - Save baseline: the last persisted normalized styling returned from the API. Use this for `Saved` / `Unsaved changes` state and leave-warning logic.
  - Reset baseline: always `DEFAULT_TEMPLATE_CONFIG`. Use this for the reset action only.
  - This distinction is necessary because the phase context explicitly says reset should restore defaults, not "revert to last save."
  - Confidence: High.

- Preserve the existing explicit persistence model.
  - `saveDraft()` remains the only persistence boundary.
  - `exportResume()` should continue to call save first through `ReviewExportStep`.
  - Update `mapDraftToResumePayload()` so style fields are included in both create and update payloads.
  - Confidence: High.

- Implement reset with immediate apply + undo toast.
  - On reset, capture the previous `styling`, apply `DEFAULT_TEMPLATE_CONFIG` immediately, and show a local MUI `Snackbar` with an `Undo` button.
  - The global `SnackbarProvider` only supports message/severity, while the dashboard already shows a local action-based snackbar pattern. Reuse that local pattern here instead of expanding the global snackbar API in this phase.
  - Confidence: High.

- Implement unsaved navigation warning in two layers.
  - Use `useBlocker(stylingDirty || contentDirty)` for in-app route changes and show a builder-local confirmation dialog.
  - Add a `beforeunload` listener using the existing Settings/Profile pattern for tab close, hard reload, or direct URL entry.
  - Confidence: Medium-High. The repo already uses `beforeunload`; `useBlocker` is the missing SPA piece.

- Keep the gallery data declarative.
  - Add presentation metadata for each template once, close to the registry: label, short description, and thumbnail strategy.
  - Do not scatter `"Classic"`, `"Modern"`, `"Minimal"` labels through the component tree.
  - Confidence: High.

## Don't Hand-Roll

- Do not build or maintain a second HTML resume renderer for the live preview. The current `ResumePreview` is already a static HTML approximation and will drift further as soon as template, font, and color styling become meaningful. Use the PDF renderer for preview so Phase 74 starts from parity instead of cleanup. Confidence: High.
- Do not create custom validation rules for template IDs, fonts, or colors in the client UI. Reuse the shared config/schema helpers and normalize before save. Confidence: High.
- Do not allow arbitrary fonts. Either register every shared allowed font family in React-pdf or reduce the allowed list to what is truly registered; the current mismatch is a correctness bug. Confidence: High.
- Do not autosave on each gallery click or color/font change. The context explicitly says style changes are previewed immediately but persisted only on explicit save/export. Confidence: High.
- Do not use `unstable_usePrompt` or `window.confirm` for leave warnings. React Router documents rough edges for prompt wrappers; use `useBlocker` with custom UI instead. Confidence: High.
- Do not introduce a new preview microservice, PDF.js integration, or screenshot generation path for this phase. The repo already has `@react-pdf/renderer` and an export document; reusing it is the lowest-risk path. Confidence: High.

## Common Pitfalls

- Font support is currently inconsistent.
  - `ALLOWED_FONT_FAMILIES` exposes `Open Sans`, `Lato`, and `Arial`, but the PDF font registration file does not register them.
  - `ModernTemplate.tsx` defaults to `Lora`, which is not in the shared allowed list.
  - If the UI ships before this is fixed, preview/export behavior will be inconsistent or fail depending on the chosen family.
  - Confidence: High.

- Forgetting to pass style props into export will create preview/export drift.
  - `exportResume()` currently renders `<ResumePDF />` without `templateId`, `themeColor`, or `fontFamily`.
  - Phase 73 must update export and preview together or the live preview will lie to the user.
  - Confidence: High.

- Dirty-state bugs are easy if you compare against defaults instead of last save.
  - Reset should go to defaults.
  - Unsaved detection should compare against the last saved normalized config.
  - These are different comparisons and should be stored separately.
  - Confidence: High.

- Freeform hex entry needs normalization on blur/save.
  - The schema only accepts `#RRGGBB`.
  - Presets can write valid values immediately, but a text field needs uppercase normalization and rejection of partial values until blur/apply.
  - Do not let transient invalid text leak into the persisted draft payload.
  - Confidence: High.

- `useMediaQuery` needs test support in jsdom.
  - MUI documents that tests need a `matchMedia` implementation.
  - Add or reuse a `window.matchMedia` test helper for review-step and responsive preview tests.
  - Confidence: High.

- PDF regeneration can feel slow if driven by unrelated renders.
  - React-pdf documents that PDFs are recomputed when the document changes; that is expected work, not a DOM patch.
  - Keep preview generation scoped to review/export, and only update the document when preview inputs actually change.
  - Confidence: Medium-High.

- Mobile preview can become unusable if the sheet does not preserve page framing.
  - The context explicitly prioritizes whole-page framing over zooming into the header area.
  - Use a tall drawer/dialog body with centered page scaling, not a cropped scroll region showing only the top third of the PDF.
  - Confidence: Medium.

## Code Examples

```ts
// Extend the builder draft once and use it everywhere.
import type { TemplateConfig } from "@shared/resume-template-config";

export interface ResumeBuilderDraft {
  currentStep: ResumeBuilderStageId;
  metadata: ResumeBuilderMetadata;
  selections: ResumeBuilderSelections;
  sections: ResumeSectionNode[];
  styling: TemplateConfig;
}
```

```ts
// Initialize from persisted resume data or defaults through the shared normalizer.
import {
  DEFAULT_TEMPLATE_CONFIG,
  normalizeTemplateConfig,
} from "@shared/resume-template-config";

const toInitialDraft = (resume?: Resume, initialJobId?: string): ResumeBuilderDraft => ({
  currentStep: "personal-info",
  metadata: {
    name: resume?.name ?? "",
    jobId: resume?.jobId ?? initialJobId,
  },
  selections: {
    bulletIds: [...(resume?.selectedBullets ?? [])],
    workHistoryBulletIds: toInitialWorkHistoryBulletIds(resume),
    skillIds: toInitialSkillIds(resume),
    projectIds: toInitialProjectIds(resume),
  },
  sections: toInitialSections(resume),
  styling: normalizeTemplateConfig({
    templateId: resume?.templateId ?? DEFAULT_TEMPLATE_CONFIG.templateId,
    themeColor: resume?.themeColor ?? DEFAULT_TEMPLATE_CONFIG.themeColor,
    fontFamily: resume?.fontFamily ?? DEFAULT_TEMPLATE_CONFIG.fontFamily,
  }),
});
```

```ts
// Save through the existing payload mapper.
export const mapDraftToResumePayload = (
  draft: ResumeBuilderDraft,
  mode: "create" | "update",
): CreateResumeDto | UpdateResumeDto => {
  const base = {
    name: draft.metadata.name,
    jobId: mode === "create" ? draft.metadata.jobId ?? undefined : draft.metadata.jobId,
    selectedBullets,
    sections,
    templateId: draft.styling.templateId,
    themeColor: draft.styling.themeColor,
    fontFamily: draft.styling.fontFamily,
  };

  return mode === "create"
    ? (base satisfies CreateResumeDto)
    : ({ ...base, isPublic: false } satisfies UpdateResumeDto);
};
```

```tsx
// Use the exact same document for preview and export.
const previewDocument = useMemo(
  () => (
    <ResumePDF
      name={draft.metadata.name || resume?.name || "Resume"}
      email={resume?.email}
      phone={resume?.phone}
      address={resume?.address}
      job={selectedJob}
      bullets={bullets}
      sections={sortedSections}
      projects={projects}
      skills={skills}
      education={education}
      training={training}
      workHistory={workHistory}
      templateId={draft.styling.templateId}
      themeColor={draft.styling.themeColor}
      fontFamily={draft.styling.fontFamily}
    />
  ),
  [
    draft.metadata.name,
    draft.styling.templateId,
    draft.styling.themeColor,
    draft.styling.fontFamily,
    selectedJob,
    bullets,
    sortedSections,
    projects,
    skills,
    education,
    training,
    workHistory,
    resume?.name,
    resume?.email,
    resume?.phone,
    resume?.address,
  ],
);
```

```tsx
// Controlled PDF preview pane with explicit rerender control.
import { useEffect } from "react";
import { usePDF } from "@react-pdf/renderer";

function ResumePdfPreviewPane({ document }: { document: React.ReactElement }) {
  const [instance, updateInstance] = usePDF({ document });

  useEffect(() => {
    updateInstance(document);
  }, [document, updateInstance]);

  if (instance.loading) return <PreviewSkeleton />;
  if (instance.error) return <PreviewErrorState />;

  return (
    <Box sx={{ height: "100%", minHeight: 560 }}>
      <iframe
        title="Resume preview"
        src={instance.url ?? undefined}
        style={{ width: "100%", height: "100%", border: 0, background: "#f5f5f5" }}
      />
    </Box>
  );
}
```

```tsx
// Mobile preview sheet: use MUI's responsive hook and temporary drawer.
import useMediaQuery from "@mui/material/useMediaQuery";
import Drawer from "@mui/material/Drawer";
import { useTheme } from "@mui/material/styles";

const theme = useTheme();
const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));

return isDesktop ? (
  <ResumePdfPreviewPane document={previewDocument} />
) : (
  <>
    <Button onClick={() => setPreviewOpen(true)}>Preview Resume</Button>
    <Drawer
      anchor="bottom"
      open={previewOpen}
      onClose={() => setPreviewOpen(false)}
      PaperProps={{ sx: { height: "92vh" } }}
    >
      <ResumePdfPreviewPane document={previewDocument} />
    </Drawer>
  </>
);
```

```tsx
// Separate reset baseline from save baseline.
const [lastSavedStyling, setLastSavedStyling] = useState(initialDraft.styling);
const [resetUndoStyling, setResetUndoStyling] = useState<TemplateConfig | null>(null);

const stylingDirty = !isEqual(draft.styling, lastSavedStyling);

const handleResetStyling = () => {
  setResetUndoStyling(draft.styling);
  actions.setStyling(DEFAULT_TEMPLATE_CONFIG);
  setResetToastOpen(true);
};

const handleUndoReset = () => {
  if (resetUndoStyling) {
    actions.setStyling(resetUndoStyling);
    setResetUndoStyling(null);
  }
};
```
