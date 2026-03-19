/**
 * Sample resume data for template previews.
 *
 * This data is used consistently across all template previews to help users
 * compare templates with meaningful, realistic content.
 *
 * Note: Type assertions are used because this is sample/preview data that only
 * needs to match the shape actually used by template components, not the full
 * database entity types.
 */

import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

/**
 * Sample work history entries for template previews.
 * Only includes fields actually used by template rendering.
 */
const sampleWorkHistory = [
  {
    id: 'wh-1',
    title: 'Senior Software Engineer',
    company: 'TechCorp',
    startDate: '2021-03-01',
    endDate: null,
    bullets: [
      { id: 'b1', text: 'Architected and deployed microservices on AWS, reducing latency by 40%' },
      { id: 'b2', text: 'Led a team of 5 engineers to rebuild the core API platform using Node.js and GraphQL' },
    ],
  },
  {
    id: 'wh-2',
    title: 'Software Engineer',
    company: 'StartupXYZ',
    startDate: '2018-06-01',
    endDate: '2021-02-01',
    bullets: [
      { id: 'b3', text: 'Built React frontend for the flagship product, improving user engagement by 25%' },
      { id: 'b4', text: 'Implemented CI/CD pipelines that reduced deployment time from 2 hours to 15 minutes' },
    ],
  },
];

/**
 * Sample skills for template previews.
 */
const sampleSkills = [
  { id: 's1', name: 'React', category: 'Frontend' },
  { id: 's2', name: 'TypeScript', category: 'Languages' },
  { id: 's3', name: 'Node.js', category: 'Backend' },
  { id: 's4', name: 'PostgreSQL', category: 'Database' },
  { id: 's5', name: 'AWS', category: 'Cloud' },
  { id: 's6', name: 'GraphQL', category: 'API' },
];

/**
 * Sample education entries for template previews.
 */
const sampleEducation = [
  {
    id: 'edu-1',
    institution: 'University of California, Berkeley',
    degree: 'Bachelor of Science',
    fieldOfStudy: 'Computer Science',
    startDate: '2014-08-01',
    endDate: '2018-05-01',
  },
];

/**
 * Sample projects for template previews.
 */
const sampleProjects = [
  {
    id: 'proj-1',
    name: 'Open Source Dashboard',
    description: 'A React-based analytics dashboard with real-time data visualization',
    startDate: '2022-01-01',
    endDate: '2022-06-01',
    highlights: [
      'Built reusable chart components used by 500+ developers',
      'Integrated WebSocket for real-time updates',
    ],
  },
];

/**
 * Sample visible sections for template previews.
 * Note: type property is included because buildResumeRenderModel uses section.type
 * to identify work history sections (not just the title).
 */
const sampleVisibleSections = [
  { title: 'Work History', bulletIds: ['b1', 'b2', 'b3', 'b4'], visible: true, type: 'work-history' as const },
  { title: 'Skills', bulletIds: [], visible: true, type: 'skills' as const },
  { title: 'Education', bulletIds: [], visible: true, type: 'education' as const },
];

/**
 * Empty section bullets map - previews don't use bullet text rendering via this map.
 */
const emptySectionBullets = new Map<string, { id: string; text: string }[]>();

/**
 * Sample resume header for template previews.
 */
const sampleHeader: ResumeBuilderHeader = {
  headerDisplayName: 'Alex Chen',
  headerTitle: 'Senior Software Engineer',
  headerEmail: 'alex.chen@email.com',
  headerPhone: '(555) 123-4567',
  headerLinkedIn: 'linkedin.com/in/alexchen',
  headerWebsite: null,
  headerLocation: 'San Francisco, CA',
};

/**
 * Sample resume data used by all template previews.
 * This data is intentionally realistic to help users make informed template decisions.
 */
const sampleResumeData = {
  name: 'Alex Chen',
  email: 'alex.chen@email.com',
  phone: '(555) 123-4567',
  address: 'San Francisco, CA',
  header: sampleHeader,
  job: {
    id: 'job-1',
    title: 'Senior Software Engineer',
    company: 'TechCorp',
  },
  visibleSections: sampleVisibleSections,
  sectionBullets: emptySectionBullets,
  workHistory: sampleWorkHistory,
  skills: sampleSkills,
  projects: sampleProjects,
  education: sampleEducation,
  training: [],
  themeColor: '#2563eb',
  fontFamily: 'Inter',
};

/**
 * Sample resume data for template previews.
 * Type assertion via unknown is safe because this is preview-only data that matches
 * the shape actually used by template components.
 */
export const SAMPLE_RESUME_DATA: TemplateProps = sampleResumeData as unknown as TemplateProps;
