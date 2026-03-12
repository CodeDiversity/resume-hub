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

// MinimalTemplate uses clean left-aligned header with muted styling
const MinimalHeader: React.FC<{
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  targetJob?: string;
  company?: string;
  tw: ReturnType<typeof createTw>;
}> = ({ name, email, phone, location, targetJob, company, tw }) => {
  const contactInfo = [email, phone, location].filter(Boolean);

  return (
    <View style={tw('mb-8')}>
      <Text style={tw('text-xl font-semibold text-gray-900 mb-1')}>
        {name}
      </Text>
      {targetJob && (
        <Text style={tw('text-sm text-gray-600 mb-2')}>
          {targetJob}{company && ` at ${company}`}
        </Text>
      )}
      <View style={tw('flex-row flex-wrap gap-x-2 text-xs text-gray-500')}>
        {contactInfo.map((info, index) => (
          <React.Fragment key={index}>
            <Text>{info}</Text>
            {index < contactInfo.length - 1 && <Text style={tw('text-gray-300')}>•</Text>}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

// MinimalTemplate uses subtle section headers with minimal dividers
const MinimalSection: React.FC<{
  title: string;
  tw: ReturnType<typeof createTw>;
  children: React.ReactNode;
}> = ({ title, tw, children }) => {
  return (
    <View style={tw('mb-6')}>
      {/* Subtle section header - gray, smaller, uppercase */}
      <Text style={tw('text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3')}>
        {title}
      </Text>
      {/* Very subtle divider - light gray */}
      <View style={[tw('w-full mb-4'), { borderBottomWidth: 0.5, borderBottomColor: '#d1d5db' }]} />
      <View>{children}</View>
    </View>
  );
};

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

  // MinimalTemplate uses muted gray bullets for subtle appearance
  const bulletColor = '#6b7280';

  return (
    <Page size="A4" style={[tw('p-12 leading-relaxed'), { fontFamily }]}>
      <MinimalHeader
        name={name}
        email={email}
        phone={phone}
        location={address}
        targetJob={job?.title}
        company={job?.company}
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
          <MinimalSection key={idx} title={section.title} tw={tw}>
            <BulletSection
              tw={tw}
              themeColor={bulletColor}
              title={section.title}
              bullets={bullets}
            />
          </MinimalSection>
        );
      })}
    </Page>
  );
};

export default MinimalTemplate;
