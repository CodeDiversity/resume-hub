import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistory } from '@/services/workHistory';
import { buildResumeRenderModel } from '@/features/resumes/utils/resumeRenderModel';
import { templateRegistry, type TemplateId } from '@/features/resumes/utils/templateRegistry';
import type { BulletOverrideMap } from '@/features/resumes/components/build-resume/types';

interface ResumePDFProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistory[];
  templateId?: string;
  themeColor?: string;
  fontFamily?: string;
  bulletOverrides?: BulletOverrideMap;
}

export default function ResumePDF(props: ResumePDFProps) {
  const {
    name,
    email,
    phone,
    address,
    job,
    bullets,
    sections,
    projects = [],
    skills = [],
    education = [],
    training = [],
    workHistory = [],
    templateId,
    themeColor,
    fontFamily,
    bulletOverrides = {},
  } = props;

  const renderModel = buildResumeRenderModel({ sections, bullets, workHistory, skills, projects, bulletOverrides });

  const templateIdNormalized = (templateId as TemplateId) || 'classic';
  const Template = templateRegistry[templateIdNormalized] || templateRegistry.classic;

  return (
    <Template 
      name={name}
      email={email}
      phone={phone}
      address={address}
      job={job}
      visibleSections={renderModel.visibleSections}
      sectionBullets={renderModel.sectionBullets}
      workHistory={renderModel.workHistory}
      skills={renderModel.skills}
      projects={renderModel.projects}
      education={education}
      training={training}
      themeColor={themeColor}
      fontFamily={fontFamily}
    />
  );
}
