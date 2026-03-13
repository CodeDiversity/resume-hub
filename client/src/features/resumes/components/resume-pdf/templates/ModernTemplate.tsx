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

const ModernHeader: React.FC<{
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
    <View
      style={[
        tw('mb-8'),
        {
          backgroundColor: `${themeColor}12`,
          borderWidth: 1,
          borderColor: `${themeColor}33`,
          borderRadius: 12,
          padding: 18,
        },
      ]}
    >
      <View style={tw('flex-row items-start')}>
        <View style={tw('flex-1')}>
          <Text style={[tw('text-xs uppercase mb-2'), { color: themeColor, letterSpacing: 2.4 }]}>
            Resume Snapshot
          </Text>
          <Text style={[tw('text-2xl font-bold mb-1'), { color: '#111827' }]}>
            {name}
          </Text>
          {targetJob && (
            <Text style={tw('text-base font-semibold text-gray-700 mb-2')}>
              {targetJob}{company && ` at ${company}`}
            </Text>
          )}
        </View>
        <View style={{ width: 120 }}>
          {contactInfo.map((info, index) => (
            <View
              key={index}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 999,
                paddingVertical: 5,
                paddingHorizontal: 10,
                marginBottom: index < contactInfo.length - 1 ? 6 : 0,
                borderWidth: 1,
                borderColor: '#e5e7eb',
              }}
            >
              <Text style={tw('text-xs text-gray-600')}>{info}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export const ModernTemplate: React.FC<TemplateProps> = ({ 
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

  // ModernTemplate uses themed color bullets
  const bulletColor = themeColor;

  return (
    <Page size="A4" style={[tw('p-10'), { fontFamily, color: '#111827' }]}>
      <ModernHeader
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
              sectionVariant="modern"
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
              sectionVariant="modern"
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
              sectionVariant="modern"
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
              sectionVariant="modern"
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
              sectionVariant="modern"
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
            sectionVariant="modern"
          />
        );
      })}
    </Page>
  );
};

export default ModernTemplate;
