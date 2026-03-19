/**
 * Sample resume data for template previews.
 *
 * This data is used consistently across all template previews to help users
 * compare templates with meaningful, realistic content.
 */

import type { Skill, Project, Education, Training, WorkHistoryRenderItem, RenderSectionInput } from '@/features/resumes/utils/resumeRenderModel';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

/**
 * Sample work history entries for template previews.
 */
const sampleWorkHistory: WorkHistoryRenderItem[] = [
  {
    id: 'wh-1',
    title: 'Senior Software Engineer',
    company: 'TechCorp',
    startDate: '2021-03-01',
    endDate: undefined, // Present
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
const sampleSkills: Skill[] = [
  { id: 's1', name: 'React', category: 'Frontend', updatedAt: new Date().toISOString() },
  { id: 's2', name: 'TypeScript', category: 'Languages', updatedAt: new Date().toISOString() },
  { id: 's3', name: 'Node.js', category: 'Backend', updatedAt: new Date().toISOString() },
  { id: 's4', name: 'PostgreSQL', category: 'Database', updatedAt: new Date().toISOString() },
  { id: 's5', name: 'AWS', category: 'Cloud', updatedAt: new Date().toISOString() },
  { id: 's6', name: 'GraphQL', category: 'API', updatedAt: new Date().toISOString() },
];

/**
 * Sample education entries for template previews.
 */
const sampleEducation: Education[] = [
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
const sampleProjects: Project[] = [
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
 */
const sampleVisibleSections: RenderSectionInput[] = [
  { title: 'Work History', bulletIds: ['b1', 'b2', 'b3', 'b4'], visible: true, order: 0, type: 'work-history' },
  { title: 'Skills', bulletIds: [], visible: true, order: 1, type: 'skills' },
  { title: 'Education', bulletIds: [], visible: true, order: 2, type: 'education' },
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
  headerWebsite: undefined,
  headerLocation: 'San Francisco, CA',
};

/**
 * Sample resume data used by all template previews.
 * This data is intentionally realistic to help users make informed template decisions.
 */
export const SAMPLE_RESUME_DATA = {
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
  training: [] as Training[],
  themeColor: '#2563eb',
  fontFamily: 'Inter',
};
