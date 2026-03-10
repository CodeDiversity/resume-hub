# Architecture: Multiple Templates

## Component Registry Pattern
1.  **Registry:** A central `templateRegistry.ts` that maps `templateId` to Component and Preview Image.
2.  **Template Interface:** All template components receive the same `ResumeData` prop.
3.  **Dynamic Rendering:**
```typescript
const Template = templateRegistry[resume.templateId].component;
return <Template data={resumeData} />;
```

## Integration Points
- **Backend:** Expand the `Resume` model in Prisma to store `templateId`. Update `createResume` and `updateResume` endpoints.
- **Frontend UI:** Add a template selection step/modal in the Resume Builder workflow.
- **PDF Export:** The `ExportPDFButton` must read the `templateId` and render the corresponding template from the registry.
- **Public Resume View:** Ensure the public view uses the selected template style.