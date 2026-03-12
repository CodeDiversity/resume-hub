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

// ModernTemplate uses contemporary left-aligned header with accent bar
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
    <View style={tw('mb-8')}>
      <View style={tw('flex-row items-start')}>
        {/* Vertical accent bar */}
        <View style={[tw('w-1 h-full mr-4'), { backgroundColor: themeColor, minHeight: 60 }]} />
        <View style={tw('flex-1')}>
          <Text style={[tw('text-2xl font-bold mb-1'), { color: themeColor }]}>
            {name}
          </Text>
          {targetJob && (
            <Text style={tw('text-base font-semibold text-gray-700 mb-2')}>
              {targetJob}{company && ` at ${company}`}
            </Text>
          )}
          <View style={tw('flex-row flex-wrap gap-x-3 text-xs text-gray-600')}>
            {contactInfo.map((info, index) => (
              <React.Fragment key={index}>
                <Text>{info}</Text>
                {index < contactInfo.length - 1 && <Text style={tw('text-gray-400')}>•</Text>}
              </React.Fragment>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

// ModernTemplate uses section headers with accent bars and horizontal dividers
const ModernSection: React.FC<{
  title: string;
  themeColor?: string;
  tw: ReturnType<typeof createTw>;
  children: React.ReactNode;
}> = ({ title, themeColor, tw, children }) => {
  return (
    <View style={tw('mb-7')}>
      <View style={tw('flex-row items-center mb-2')}>
        {/* Vertical accent bar */}
        <View style={[tw('w-1 mr-2'), { backgroundColor: themeColor, minHeight: 16 }]} />
        <Text style={[tw('text-sm font-bold uppercase tracking-wider'), { color: themeColor }]}>
          {title}
        </Text>
      </View>
      {/* Horizontal divider */}
      <View style={[tw('w-full mb-4'), { borderBottomWidth: 1, borderBottomColor: themeColor }]} />
      <View>{children}</View>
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
    <Page size="A4" style={[tw('p-10'), { fontFamily }]}>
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
              bulletColor={bulletColor}
            />
          );
        }

        const bullets = sectionBullets.get(section.title) ?? [];
        return (
          <ModernSection key={idx} title={section.title} themeColor={themeColor} tw={tw}>
            <BulletSection
              tw={tw}
              themeColor={bulletColor}
              title={section.title}
              bullets={bullets}
            />
          </ModernSection>
        );
      })}
    </Page>
  );
};

export default ModernTemplate;
