import React from 'react';
import { Page, View, Text, Link } from '@react-pdf/renderer';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { createTw } from '@/features/resumes/components/resume-pdf/utils/tailwind';
import ExperienceSection from '@/features/resumes/components/resume-pdf/sections/ExperienceSection';
import ProjectsSection from '@/features/resumes/components/resume-pdf/sections/ProjectsSection';
import EducationSection from '@/features/resumes/components/resume-pdf/sections/EducationSection';
import SkillsSection from '@/features/resumes/components/resume-pdf/sections/SkillsSection';
import BulletSection from '@/features/resumes/components/resume-pdf/sections/BulletSection';
import TrainingSection from '@/features/resumes/components/resume-pdf/sections/TrainingSection';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader, type TemplateHeaderContact } from '@/features/resumes/utils/templateHeader';

const MinimalHeader: React.FC<{
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  tw: ReturnType<typeof createTw>;
}> = ({ displayName, title, company, contacts, tw }) => {
  return (
    <View style={[tw('mb-8'), { borderBottomWidth: 0.5, borderBottomColor: '#d1d5db', paddingBottom: 22 }]}>
      <Text style={[tw('text-xs uppercase mb-2'), { color: '#9ca3af', letterSpacing: 2.6 }]}>
        Selected Profile
      </Text>
      {displayName && (
        <Text style={tw('text-2xl font-semibold text-gray-900 mb-1')}>
          {displayName}
        </Text>
      )}
      {title && (
        <Text style={tw('text-sm text-gray-600 mb-3')}>
          {title}{company && ` at ${company}`}
        </Text>
      )}
      <View style={tw('flex-row flex-wrap')}>
        {contacts.map((contact, index) => (
          <React.Fragment key={index}>
            {contact.href ? (
              <Link src={contact.href} style={tw('text-xs text-gray-500')}>
                {contact.text}
              </Link>
            ) : (
              <Text style={tw('text-xs text-gray-500')}>{contact.text}</Text>
            )}
            {index < contacts.length - 1 && <Text style={tw('text-xs text-gray-300 mx-2')}>•</Text>}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

export const MinimalTemplate: React.FC<TemplateProps> = ({ 
  name, 
  email, 
  phone, 
  address, 
  header,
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
  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  return (
    <Page size="A4" style={[tw('p-12 leading-relaxed'), { fontFamily, color: '#111827' }]}>
      <MinimalHeader
        displayName={resolvedHeader.displayName}
        title={resolvedHeader.title}
        company={resolvedHeader.company}
        contacts={resolvedHeader.contacts}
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
              sectionVariant="minimal"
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
              sectionVariant="minimal"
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
              sectionVariant="minimal"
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
              sectionVariant="minimal"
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
              sectionVariant="minimal"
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
            sectionVariant="minimal"
          />
        );
      })}
    </Page>
  );
};

export default MinimalTemplate;
