# Technology Stack: Resume Templates

## Recommended Stack Additions

### Styling & PDF Generation
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `react-pdf-tailwind` | `^2.3.0` | Tailwind styling for PDFs | Allows rapid development of visual templates using familiar Tailwind classes, converting them to react-pdf compatible styles. |
| `@react-pdf/renderer` | `^4.3.2` | Core PDF Generation | Already in project; high compatibility with React 19 and generates selectable (ATS-friendly) text. |

### Database
| Technology | Action | Field | Why |
|------------|--------|-------|-----|
| Prisma | Migration | `Resume.templateId` | To store the user's selected visual style for a specific resume/application. |

## What NOT to Add
- **Puppeteer/Headless Chrome:** Overkill for this use case and significantly increases server overhead/cost.
- **Complex UI Frameworks:** Stick to existing MUI components for the selection UI.