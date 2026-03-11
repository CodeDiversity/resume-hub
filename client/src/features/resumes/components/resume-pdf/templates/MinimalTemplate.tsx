import React from 'react';
import { Page, Document } from '@react-pdf/renderer';
import type { TemplateProps } from '../../../../utils/templateRegistry';
import { createTw } from '../utils/tailwind';
import { PDFHeader } from '../shared/PDFHeader';
import ExperienceSection from '../sections/ExperienceSection';
import ProjectsSection from '../sections/ProjectsSection';
import EducationSection from '../sections/EducationSection';
import SkillsSection from '../sections/SkillsSection';
import BulletSection from '../sections/BulletSection';
import TrainingSection from '../sections/TrainingSection';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';

export const MinimalTemplate: React.FC<TemplateProps> = ({ 
  name, 
  email, 
  phone, 
  address, 
  job, 
  visibleSections,
  sectionBullets,
  workHistory,
  skills,
  projects,
  education = [],
  training = [],
  themeColor = '#000000',
  fontFamily = 'Roboto'
}) => {
  const tw = createTw({
    theme: {
      extend: {
        fontFamily: {
          sans: [fontFamily],
        },
      },
    },
  });

  return (
    <Document>
      <Page size="A4" style={tw('p-12')}>
        <PDFHeader 
          tw={tw} 
          themeColor={themeColor} 
          name={name} 
          email={email} 
          phone={phone} 
          location={address} 
          targetJob={job?.title}
        />
        
        {visibleSections.map((section, idx) => {
          if (section.title === WORK_HISTORY_TITLE) {
            return (
              <ExperienceSection 
                key={idx}
                tw={tw}
                themeColor={themeColor}
                workHistory={workHistory}
              />
            );
          }
          
          if (section.title === 'Projects') {
            return (
              <ProjectsSection 
                key={idx}
                tw={tw}
                themeColor={themeColor}
                projects={projects}
              />
            );
          }

          if (section.title === 'Education') {
            return (
              <EducationSection 
                key={idx}
                tw={tw}
                themeColor={themeColor}
                education={education}
              />
            );
          }

          if (section.title === 'Skills') {
            return (
              <SkillsSection 
                key={idx}
                tw={tw}
                themeColor={themeColor}
                skills={skills}
              />
            );
          }

          if (section.title === 'Training' || section.title === 'Certifications') {
            return (
              <TrainingSection 
                key={idx}
                tw={tw}
                themeColor={themeColor}
                training={training}
              />
            );
          }

          const bullets = sectionBullets.get(section.title) ?? [];
          return (
            <BulletSection 
              key={idx}
              tw={tw}
              themeColor={themeColor}
              title={section.title}
              bullets={bullets}
            />
          );
        })}
      </Page>
    </Document>
  );
};

export default MinimalTemplate;
