# Phase 74 Research: Export & Public View Integration

## Standard Stack

- Use `@react-pdf/renderer` as the single PDF engine for both builder download and public-page download. It supports browser download flows (`PDFDownloadLink`, `BlobProvider`, `usePDF`) and server-side generation (`renderToStream`) from the same document component model. Confidence: high. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf advanced: on the fly rendering](https://react-pdf.org/advanced), [react-pdf node API](https://react-pdf.org/node).
- Keep `react-pdf-tailwind` as a convenience layer only if the repo already leans on it. Treat it as a translator from a compatible subset of Tailwind syntax into `react-pdf` style objects, not as proof that browser Tailwind classes and PDF styles are interchangeable. Confidence: high. Sources: [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind), [react-pdf styling](https://react-pdf.org/styling).
- For the public resume page, render normal React DOM components, not an embedded PDF-first UI. The public page needs to feel like a clean shared document, but it should remain an HTML surface for fast loading, responsive layout, and straightforward action handling. Confidence: medium-high. This is an architectural inference from the phase context plus the fact that `@react-pdf/renderer` is a distinct PDF renderer rather than a DOM renderer. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf styling](https://react-pdf.org/styling).
- Standardize fonts by shipping a curated font asset set once and mapping each allowed `fontFamily` to both web and PDF registrations. On the web, load the same family through `@font-face`; in PDFs, register matching files through `Font.register`. Confidence: high. Sources: [react-pdf fonts](https://react-pdf.org/fonts), [MDN @font-face](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40font-face), [MDN CSS Font Loading API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Font_Loading_API).
- Prefer local or app-hosted font assets over third-party runtime fetches for parity-sensitive resume rendering. This reduces drift between browser and PDF output and avoids render-time surprises. Confidence: medium. This is an inference from the need for controlled parity plus the `react-pdf` requirement to explicitly register font sources. Sources: [react-pdf fonts](https://react-pdf.org/fonts), [MDN web fonts](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Web_fonts).

## Architecture Patterns

- Use one canonical `ResumeRenderModel` as the content contract for all three surfaces: builder preview, public HTML view, and PDF document. Do not let any of those surfaces reshape raw API payloads independently. Confidence: high. This aligns directly with the existing shared render-model noted in phase context.
- Add a template registry with one manifest per template:
  - `templateId`
  - token builder: `{ themeColor, fontFamily } -> normalized template tokens`
  - HTML renderer
  - PDF renderer
  - optional parity test fixture metadata
  Confidence: high. This is the cleanest way to preserve Phase 72/73 template work while avoiding per-surface branching.
- Normalize styling into template tokens, not ad hoc class strings. Recommended token shape:
  - typography: `fontFamily`, `headingWeight`, `bodySize`, `lineHeight`
  - color: `accent`, `mutedText`, `rule`, `tagBg`
  - layout: `pagePadding`, `sectionGap`, `sidebarWidth`, `headingSpacing`
  Confidence: high. On web, tokens become CSS variables or inline style props; in PDF, the same tokens become `StyleSheet` values or `react-pdf-tailwind` theme inputs. Sources: [MDN custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties), [react-pdf styling](https://react-pdf.org/styling), [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind).
- Maintain two renderer layers per template, but one styling source of truth:
  - HTML template component for the public page and builder preview
  - PDF template component for download
  - shared section partials where the layout logic is semantically identical
  Confidence: high. Critical claim: do not try to make one JSX tree render unchanged in both DOM and `@react-pdf/renderer`. `react-pdf` uses its own primitives (`Document`, `Page`, `View`, `Text`) and only supports a bounded style/property model, while `react-pdf-tailwind` explicitly supports only a compatible subset. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf styling](https://react-pdf.org/styling), [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind).
- Apply privacy filtering before rendering, not inside template components. Recommended pipeline:
  - fetch public resume payload
  - convert to `ResumeRenderModel`
  - apply `publicVisibilityPolicy`
  - hand the sanitized model to both public HTML and public PDF renderers
  Confidence: high. This preserves the phase decision that public surfaces omit phone and street address by default.
- For download wiring, use a small adapter instead of duplicating export logic:
  - `buildPdfDocument({ model, templateId, tokens, visibility })`
  - builder download calls it with owner-visible data
  - public download calls it with public-visible data
  Confidence: high. Sources: [react-pdf advanced: on the fly rendering](https://react-pdf.org/advanced), [react-pdf node API](https://react-pdf.org/node).
- Add parity verification at the template-registry level:
  - fixture resume data per template
  - expected token set per template/color/font
  - Playwright screenshot for public HTML
  - generated PDF snapshot or PDF-to-image screenshot comparison for the same fixture
  Confidence: medium-high. Playwright officially supports visual screenshot baselines; the PDF comparison harness is an implementation choice. Sources: [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots), [Playwright pageAssertions.toHaveScreenshot](https://playwright.dev/docs/next/api/class-pageassertions).

## Don't Hand-Roll

- Do not hand-roll a PDF layout engine or raw PDF writer. Use `@react-pdf/renderer` primitives, page wrapping, fixed elements, and widow/orphan controls. Confidence: high. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf advanced](https://react-pdf.org/advanced).
- Do not hand-roll font parsing, embedding, or weight fallback rules. Register curated font files and let `react-pdf` select the nearest registered weight/style. Confidence: high. Sources: [react-pdf fonts](https://react-pdf.org/fonts), [MDN @font-face](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40font-face).
- Do not hand-roll Tailwind-to-PDF compatibility. If the repo wants utility-style ergonomics in PDFs, keep using `react-pdf-tailwind`; otherwise write explicit PDF style objects. Confidence: high. Sources: [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind), [react-pdf styling](https://react-pdf.org/styling).
- Do not hand-roll page-break heuristics in app code until the built-in `wrap`, `break`, `fixed`, `orphans`, `widows`, and `minPresenceAhead` controls are exhausted. Confidence: high. Sources: [react-pdf advanced](https://react-pdf.org/advanced).
- Do not hand-roll public/private field stripping inside individual sections. Centralize it in one visibility policy module so HTML and PDF cannot diverge. Confidence: high.
- Do not hand-roll a "universal template component" that mixes DOM tags and PDF primitives behind conditionals. That pattern becomes brittle fast and usually causes parity drift. Confidence: high. This is an inference backed by `react-pdf`'s separate primitive system and limited styling model. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf styling](https://react-pdf.org/styling).

## Common Pitfalls

- Font parity breaks when the web view uses one asset format and the PDF uses another family or weight map. `react-pdf` supports TTF and WOFF, and variable fonts are explicitly called out as not working properly there. If the browser uses a variable font or WOFF2-only asset while the PDF uses a different fallback, the resume will drift. Confidence: high. Sources: [react-pdf fonts](https://react-pdf.org/fonts), [MDN web fonts](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Web_fonts).
- Styled DOM layouts do not translate 1:1 to PDF. `react-pdf` supports a specific subset of CSS-like properties and its own layout primitives, so browser-only constructs will silently create mismatch pressure. Confidence: high. Sources: [react-pdf styling](https://react-pdf.org/styling), [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind).
- Headings and section blocks can split awkwardly across pages unless you use the built-in wrapping controls. Resume PDFs look unpolished when a heading lands at the bottom of a page or a compact block gets split mid-section. Confidence: high. Sources: [react-pdf advanced](https://react-pdf.org/advanced).
- Re-render cost can become noticeable if every style-picker change regenerates a PDF blob immediately. `usePDF` exists specifically because document recomputation can be expensive; update it deliberately rather than on every transient UI event. Confidence: high. Sources: [react-pdf advanced: usePDF](https://react-pdf.org/advanced).
- Public/download parity can fail even when builder/download parity looks good if the public API does not carry the same style fields or if the public page re-derives defaults differently. Confidence: high. This follows directly from the phase context and should be treated as a contract bug class.
- Screenshot-based visual tests can be flaky across environments because browser rendering differs by OS, browser, hardware, and font availability. Keep snapshot generation environment-stable and use it as a parity alarm, not absolute proof of pixel identity. Confidence: high. Sources: [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots).
- Negative claim, verified: do not promise exact browser-PDF pixel identity. The HTML public page and `react-pdf` document are different rendering engines. The correct goal for this phase is controlled template/color/font parity with shared tokens and fixtures, not literal shared CSS. Confidence: high. Sources: [react-pdf overview](https://react-pdf.org/), [react-pdf styling](https://react-pdf.org/styling), [react-pdf-tailwind npm README](https://www.npmjs.com/package/react-pdf-tailwind).

## Code Examples

```ts
// Shared contract: one normalized model, one normalized token object.
export type ResumeTemplateId = "classic" | "modern" | "minimal";

export type ResumeStyleSelection = {
  templateId: ResumeTemplateId;
  themeColor: string;
  fontFamily: "Inter" | "Lora" | "Source Sans 3";
};

export type TemplateTokens = {
  fontFamily: string;
  accent: string;
  mutedText: string;
  headingWeight: number;
  bodySize: number;
  lineHeight: number;
  pagePadding: number;
  sectionGap: number;
};

export function buildTemplateTokens(
  selection: ResumeStyleSelection,
): TemplateTokens {
  return {
    fontFamily: selection.fontFamily,
    accent: selection.themeColor,
    mutedText: "#475569",
    headingWeight: 700,
    bodySize: 10.5,
    lineHeight: 1.35,
    pagePadding: 32,
    sectionGap: 14,
  };
}
```

```tsx
// Template registry: one place that binds HTML + PDF renderers to the same tokens.
type TemplateDefinition = {
  renderHtml: (props: ResumeTemplateProps) => React.ReactNode;
  renderPdf: (props: ResumeTemplateProps) => React.ReactElement;
};

type ResumeTemplateProps = {
  model: ResumeRenderModel;
  tokens: TemplateTokens;
};

export const resumeTemplates: Record<ResumeTemplateId, TemplateDefinition> = {
  classic: {
    renderHtml: (props) => <ClassicResumeHtml {...props} />,
    renderPdf: (props) => <ClassicResumePdf {...props} />,
  },
  modern: {
    renderHtml: (props) => <ModernResumeHtml {...props} />,
    renderPdf: (props) => <ModernResumePdf {...props} />,
  },
  minimal: {
    renderHtml: (props) => <MinimalResumeHtml {...props} />,
    renderPdf: (props) => <MinimalResumePdf {...props} />,
  },
};
```

```tsx
// Public flow: sanitize once, then feed both public HTML and PDF from the same inputs.
export function buildPublicResumeArtifacts(resume: ResumeRecord) {
  const model = buildResumeRenderModel(resume);
  const publicModel = applyPublicVisibilityPolicy(model);
  const tokens = buildTemplateTokens({
    templateId: resume.templateId,
    themeColor: resume.themeColor,
    fontFamily: resume.fontFamily,
  });

  const template = resumeTemplates[resume.templateId];

  return {
    html: template.renderHtml({ model: publicModel, tokens }),
    pdf: template.renderPdf({ model: publicModel, tokens }),
  };
}
```

```tsx
// PDF download wiring: same PDF document factory for builder and public page.
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";

export function ResumePdfDocument({
  model,
  tokens,
  templateId,
}: {
  model: ResumeRenderModel;
  tokens: TemplateTokens;
  templateId: ResumeTemplateId;
}) {
  const template = resumeTemplates[templateId];
  return <Document>{template.renderPdf({ model, tokens })}</Document>;
}

const styles = StyleSheet.create({
  page: {
    padding: 32,
  },
});

function ClassicResumePdf({ model, tokens }: ResumeTemplateProps) {
  return (
    <Page
      size="A4"
      style={[
        styles.page,
        {
          fontFamily: tokens.fontFamily,
          color: "#0f172a",
          fontSize: tokens.bodySize,
        },
      ]}
      wrap
    >
      <View fixed style={{ top: 0, left: 0, right: 0, height: 4, backgroundColor: tokens.accent }} />
      <Text
        style={{ fontSize: 22, fontWeight: tokens.headingWeight, marginBottom: 6 }}
        orphans={2}
        widows={2}
      >
        {model.identity.fullName}
      </Text>
      <Text style={{ color: tokens.mutedText }}>{model.identity.email}</Text>
    </Page>
  );
}
```

```tsx
// Public page download: use usePDF so blob regeneration is explicit.
import { useEffect } from "react";
import { usePDF } from "@react-pdf/renderer";

export function PublicResumeDownload({
  document,
  fileName,
}: {
  document: React.ReactElement;
  fileName: string;
}) {
  const [instance, update] = usePDF({ document });

  useEffect(() => {
    update(document);
  }, [document, update]);

  if (instance.loading) return <button disabled>Preparing PDF...</button>;
  if (instance.error || !instance.url) return <button disabled>PDF unavailable</button>;

  return (
    <a href={instance.url} download={fileName}>
      Download PDF
    </a>
  );
}
```

```css
/* Public HTML renderer: use CSS variables for the same normalized tokens. */
.resume-theme {
  --resume-accent: #2563eb;
  --resume-muted-text: #475569;
  --resume-font-family: "Source Sans 3", sans-serif;
  color: #0f172a;
  font-family: var(--resume-font-family);
}

.resume-theme .section-title {
  color: var(--resume-accent);
}

.resume-theme .meta {
  color: var(--resume-muted-text);
}
```
