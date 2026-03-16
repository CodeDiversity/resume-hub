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

const ModernHeader: React.FC<{
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  themeColor?: string;
  tw: ReturnType<typeof createTw>;
}> = ({ displayName, title, company, contacts, themeColor, tw }) => {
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
          {displayName && (
            <Text style={[tw('text-2xl font-bold mb-1'), { color: '#111827' }]}>
              {displayName}
            </Text>
          )}
          {title && (
            <Text style={tw('text-base font-semibold text-gray-700 mb-2')}>
              {title}{company && ` at ${company}`}
            </Text>
          )}
        </View>
        <View style={[tw('flex-wrap'), { minWidth: 80 }]}>
          {contacts.map((contact, index) => (
            <View
              key={index}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 999,
                paddingVertical: 5,
                paddingHorizontal: 10,
                marginBottom: index < contacts.length - 1 ? 6 : 0,
                borderWidth: 1,
                borderColor: '#e5e7eb',
              }}
            >
              {contact.href ? (
                <Link src={contact.href} style={tw('text-xs text-gray-600')}>
                  {contact.text}
                </Link>
              ) : (
                <Text style={tw('text-xs text-gray-600')}>{contact.text}</Text>
              )}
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

  // ModernTemplate uses themed color bullets
  const bulletColor = themeColor;
  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  return (
    <Page size="A4" style={[tw('p-10'), { fontFamily, color: '#111827' }]}>
      <ModernHeader
        displayName={resolvedHeader.displayName}
        title={resolvedHeader.title}
        company={resolvedHeader.company}
        contacts={resolvedHeader.contacts}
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
