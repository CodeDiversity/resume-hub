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

const ExecutiveHeader: React.FC<{
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  themeColor?: string;
  tw: ReturnType<typeof createTw>;
}> = ({ displayName, title, company, contacts, themeColor, tw }) => {
  return (
    <View style={{ alignItems: 'center', marginBottom: 20 }}>
      {/* Name - centered, large, bold */}
      {displayName && (
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: 4 }}>
          {displayName}
        </Text>
      )}

      {/* Title with company - centered, theme color */}
      {title && (
        <Text style={{ fontSize: 14, color: themeColor, textAlign: 'center', marginBottom: 12 }}>
          {title}{company && ` at ${company}`}
        </Text>
      )}

      {/* Horizontal divider - centered, thin gray line */}
      <View
        style={{
          height: 1,
          backgroundColor: '#d1d5db',
          width: '60%',
          marginTop: 8,
          marginBottom: 12,
        }}
      />

      {/* Contact info - centered inline with | separators */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
        {contacts.map((contact, index) => (
          <View key={index} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {contact.href ? (
              <Link
                src={contact.href}
                style={{ fontSize: 10, color: '#6b7280' }}
              >
                {contact.text}
              </Link>
            ) : (
              <Text style={{ fontSize: 10, color: '#6b7280' }}>
                {contact.text}
              </Text>
            )}
            {index < contacts.length - 1 && (
              <Text style={{ fontSize: 10, color: '#d1d5db', marginHorizontal: 8 }}>|</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

export const ExecutiveTemplate: React.FC<TemplateProps> = ({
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
  themeColor = '#1e3a5f',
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

  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  // Executive template uses theme color for bullets
  const bulletColor = themeColor;

  return (
    <Page size="A4" style={[tw('p-10'), { fontFamily, color: '#111827' }]}>
      {/* Centered Executive Header */}
      <ExecutiveHeader
        displayName={resolvedHeader.displayName}
        title={resolvedHeader.title}
        company={resolvedHeader.company}
        contacts={resolvedHeader.contacts}
        themeColor={themeColor}
        tw={tw}
      />

      {/* Single-column section content - traditional resume format */}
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

export default ExecutiveTemplate;
