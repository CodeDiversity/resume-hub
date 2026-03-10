# Domain Pitfalls: Resume Templates

1.  **The "Pretty but Blind" Trap:** Complex graphic templates (with skill bars, icons, or complex columns) often fail ATS parsers. 
    - *Prevention:* Always test new templates with an ATS simulator. Keep it simple.
2.  **Font Embedding Issues:** `react-pdf` requires manual font registration.
    - *Prevention:* Ensure every template uses fonts from a shared `fontRegistry` that calls `Font.register`.
3.  **Bundle Bloat:** Multiple templates can increase the client bundle.
    - *Prevention:* Use dynamic imports for the PDF components if the number of templates exceeds 5.
4.  **Rendering Engine Constraints:** `@react-pdf/renderer` does not support standard CSS (Flexbox is limited, Grid is absent).
    - *Prevention:* Understand and design specifically for the react-pdf primitives (`View`, `Text`, `Page`). Use `react-pdf-tailwind` to bridge the gap.