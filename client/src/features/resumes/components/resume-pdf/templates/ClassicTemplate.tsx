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

const ClassicHeader: React.FC<{
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  themeColor?: string;
  tw: ReturnType<typeof createTw>;
}> = ({ displayName, title, company, contacts, themeColor, tw }) => {
  return (
    <View style={[tw('mb-6 items-center'), { borderBottomWidth: 1.5, borderBottomColor: themeColor, paddingBottom: 18 }]}>
      <Text style={[tw('text-xs uppercase mb-2'), { color: '#6b7280', letterSpacing: 2.4 }]}>
        Resume
      </Text>
      {displayName && (
        <Text style={[tw('text-2xl font-bold mb-1'), { color: '#111827' }]}>
          {displayName}
        </Text>
      )}
      {title && (
        <Text style={[tw('text-base font-semibold mb-2'), { color: themeColor }]}>
          {title}{company && ` at ${company}`}
        </Text>
      )}
      <View style={tw('flex-row flex-wrap justify-center')}>
        {contacts.map((contact, index) => (
          <React.Fragment key={index}>
            {contact.href ? (
              <Link src={contact.href} style={tw('text-xs text-gray-600')}>
                {contact.text}
              </Link>
            ) : (
              <Text style={tw('text-xs text-gray-600')}>{contact.text}</Text>
            )}
            {index < contacts.length - 1 && <Text style={tw('text-xs text-gray-400 mx-2')}>•</Text>}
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

  // ClassicTemplate uses standard black bullets
  const bulletColor = '#000000';
  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  return (
    <Page size="A4" style={[tw('p-8'), { fontFamily, color: '#111827' }]}>
      <ClassicHeader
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
