import React from 'react';
import { Page, View, Text } from '@react-pdf/renderer';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { createTw } from '@/features/resumes/components/resume-pdf/utils/tailwind';
import ExperienceSection from '@/features/resumes/components/resume-pdf/sections/ExperienceSection';
import ProjectsSection from '@/features/resumes/components/resume-pdf/sections/ProjectsSection';
import EducationSection from '@/features/resumes/components/resume-pdf/sections/EducationSection';
import SkillsSection from '@/features/resumes/components/resume-pdf/sections/SkillsSection';
import BulletSection from '@/features/resumes/components/resume-pdf/sections/BulletSection';
import TrainingSection from '@/features/resumes/components/resume-pdf/sections/TrainingSection';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';

const ClassicHeader: React.FC<{
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  targetJob?: string;
  company?: string;
  themeColor?: string;
  tw: ReturnType<typeof createTw>;
}> = ({ name, email, phone, location, targetJob, company, themeColor, tw }) => {
  const contactInfo = [email, phone, location].filter(Boolean);

  return (
    <View style={[tw('mb-6 items-center'), { borderBottomWidth: 1.5, borderBottomColor: themeColor, paddingBottom: 18 }]}>
      <Text style={[tw('text-xs uppercase mb-2'), { color: '#6b7280', letterSpacing: 2.4 }]}>
        Resume
      </Text>
      <Text style={[tw('text-2xl font-bold mb-1'), { color: '#111827' }]}>
        {name}
      </Text>
      {targetJob && (
        <Text style={[tw('text-base font-semibold mb-2'), { color: themeColor }]}>
          {targetJob}{company && ` at ${company}`}
        </Text>
      )}
      <View style={tw('flex-row flex-wrap justify-center')}>
        {contactInfo.map((info, index) => (
          <React.Fragment key={index}>
            <Text style={tw('text-xs text-gray-600')}>{info}</Text>
            {index < contactInfo.length - 1 && <Text style={tw('text-xs text-gray-400 mx-2')}>•</Text>}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

export const ClassicTemplate: React.FC<TemplateProps> = ({ 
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

  // ClassicTemplate uses standard black bullets
  const bulletColor = '#000000';

  return (
    <Page size="A4" style={[tw('p-8'), { fontFamily, color: '#111827' }]}>
      <ClassicHeader
        name={name}
        email={email}
        phone={phone}
        location={address}
        targetJob={job?.title}
        company={job?.company}
        themeColor={themeColor}
        tw={tw}
      />

      {visibleSections.map((section, idx) => {
        if (section.title === WORK_HISTORY_TITLE) {
          return (
            <ExperienceSection
              key={idx}
              tw={tw}
              themeColor={themeColor}
              workHistory={workHistory}
              bulletColor={bulletColor}
              sectionVariant="classic"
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
              bulletColor={bulletColor}
              sectionVariant="classic"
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
              sectionVariant="classic"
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
              sectionVariant="classic"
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
              bulletColor={bulletColor}
              sectionVariant="classic"
            />
          );
        }

        const bullets = sectionBullets.get(section.title) ?? [];
        return (
          <BulletSection
            key={idx}
            tw={tw}
            themeColor={bulletColor}
            title={section.title}
            bullets={bullets}
            sectionVariant="classic"
          />
        );
      })}
    </Page>
  );
};

export default ClassicTemplate;
