---
phase: quick
plan: 27
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
  - client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/ExperienceSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/ProjectsSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/EducationSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/SkillsSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/TrainingSection.tsx
  - client/src/features/resumes/components/resume-pdf/sections/BulletSection.tsx
  - client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx
  - client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx
  - client/src/features/resumes/components/resume-pdf/templates/MinimalTemplate.tsx
  - client/src/features/resumes/components/templates/ClassicHtml.tsx
  - client/src/features/resumes/components/templates/ModernHtml.tsx
  - client/src/features/resumes/components/templates/MinimalHtml.tsx
  - client/src/features/resumes/components/build-resume/TemplateGallery.tsx
  - client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx
  - client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx
  - client/src/features/resumes/components/PublicResumeView.tsx
  - client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.job-context.test.tsx
  - client/src/features/resumes/components/resume-pdf/utils/tailwind.ts
  - client/src/features/resumes/utils/fontLoader.ts
  - client/src/features/resumes/utils/fontLoader.test.ts
  - client/src/pages/__tests__/DashboardResumeManagement.test.tsx
autonomous: true
requirements: []
user_setup: []
---

<objective>
Fix PDF bullet alignment and refresh the three resume templates so the in-app preview and exported resume feel more intentional and visually distinct.
</objective>

<context>
The screenshot showed bullet dots drifting off baseline in the PDF preview. The existing template system also only differentiated the header strongly, while most shared sections still rendered with a common look.
</context>

<tasks>

<task type="auto">
  <name>Fix shared bullet alignment in PDF output</name>
  <files>client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</files>
  <action>
Move bullets into a fixed-width leading column so wrapped lines align consistently under the bullet text instead of shifting under the dot.
  </action>
  <done>Bullet lists align cleanly in work history, projects, and custom sections</done>
</task>

<task type="auto">
  <name>Push template variants into shared PDF sections</name>
  <files>client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx, client/src/features/resumes/components/resume-pdf/sections/*, client/src/features/resumes/components/resume-pdf/templates/*</files>
  <action>
Add classic, modern, and minimal section variants and pass them through all resume section components so each template has a consistent section rhythm beyond just the header.
  </action>
  <done>Every template has distinct PDF section styling across all resume sections</done>
</task>

<task type="auto">
  <name>Refresh HTML templates and picker copy</name>
  <files>client/src/features/resumes/components/templates/*, client/src/features/resumes/components/build-resume/TemplateGallery.tsx</files>
  <action>
Update the three HTML templates and the template gallery descriptions/thumbnail treatments so the public preview and picker better reflect the revised visual direction.
  </action>
  <done>HTML templates and picker feel aligned with the new PDF designs</done>
</task>

<task type="auto">
  <name>Clear touched resume lint debt and validate</name>
  <files>client/src/features/resumes/components/PublicResumeView.tsx, client/src/features/resumes/utils/fontLoader.ts, client/src/features/resumes/utils/fontLoader.test.ts, client/src/pages/__tests__/DashboardResumeManagement.test.tsx, client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.job-context.test.tsx</files>
  <action>
Resolve existing lint violations encountered during validation in nearby resume-related files, then run the required root validation commands.
  </action>
  <verify>
    <automated>npm run lint:ci</automated>
    <automated>npm run test:ci</automated>
  </verify>
  <done>Repo lint and tests pass from the root</done>
</task>

</tasks>
