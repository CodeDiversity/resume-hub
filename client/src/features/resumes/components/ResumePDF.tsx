import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistory } from '@/services/workHistory';
import { buildResumeRenderModel, WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import PDFLayout from '@/features/resumes/components/resume-pdf/PDFLayout';
import ExperienceSection from '@/features/resumes/components/resume-pdf/sections/ExperienceSection';
import ProjectsSection from '@/features/resumes/components/resume-pdf/sections/ProjectsSection';
import SkillsSection from '@/features/resumes/components/resume-pdf/sections/SkillsSection';
import EducationSection from '@/features/resumes/components/resume-pdf/sections/EducationSection';
import TrainingSection from '@/features/resumes/components/resume-pdf/sections/TrainingSection';
import BulletSection from '@/features/resumes/components/resume-pdf/sections/BulletSection';

interface ResumePDFProps {
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistory[];
}

export default function ResumePDF({ 
  name, 
  job, 
  bullets, 
  sections, 
  projects = [], 
  skills = [], 
  education = [], 
  training = [], 
  workHistory = [] 
}: ResumePDFProps) {
  const renderModel = buildResumeRenderModel({ sections, bullets, workHistory, skills, projects });
  const visibleSections = renderModel.visibleSections;

  return (
    <PDFLayout name={name} job={job}>
      {visibleSections.map((section, index) => {
        // Render Work History section
        if (section.title === WORK_HISTORY_TITLE) {
          return <ExperienceSection key={index} workHistory={renderModel.workHistory} />;
        }

        // Render Projects section
        if (section.title === 'Projects') {
          return <ProjectsSection key={index} projects={renderModel.projects} />;
        }

        // Render Skills section
        if (section.title === 'Skills') {
          return <SkillsSection key={index} skills={renderModel.skills} />;
        }

        // Render Education section
        if (section.title === 'Education') {
          return <EducationSection key={index} education={education} />;
        }

        // Render Training section
        if (section.title === 'Training') {
          return <TrainingSection key={index} training={training} />;
        }

        // Render regular bullet sections
        const sectionBullets = renderModel.sectionBullets.get(section.title) ?? [];
        return <BulletSection key={index} title={section.title} bullets={sectionBullets} />;
      })}
    </PDFLayout>
  );
}
