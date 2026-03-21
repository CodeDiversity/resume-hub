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

const BoldHeader: React.FC<{
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  themeColor?: string;
}> = ({ displayName, title, company, contacts, themeColor }) => {
  return (
    <View style={{ marginBottom: 24 }}>
      {/* Name - large, bold, high-contrast */}
      {displayName && (
        <Text style={{
          fontSize: 28,
          fontWeight: 700,
          color: '#111827',
          lineHeight: 1.1,
          marginBottom: 4
        }}>
          {displayName}
        </Text>
      )}

      {/* Title with company - theme color, left aligned */}
      {title && (
        <Text style={{
          fontSize: 14,
          color: themeColor,
          marginBottom: 8
        }}>
          {title}{company && ` at ${company}`}
        </Text>
      )}

      {/* Contact info - 10px, pipe-separated, left aligned row */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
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

const BoldSectionHeader: React.FC<{
  title: string;
  themeColor?: string;
}> = ({ title, themeColor }) => {
  return (
    <View style={{
      borderBottomWidth: 1,
      borderBottomColor: '#e5e7eb',
      paddingBottom: 6,
      marginBottom: 14,
      marginTop: 20
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* Left accent bar - 4px wide, 18px tall */}
        <View
          style={{
            width: 4,
            height: 18,
            backgroundColor: themeColor,
            marginRight: 8,
          }}
        />
        <Text style={{
          fontSize: 14,
          fontWeight: 700,
          color: themeColor,
          textTransform: 'uppercase',
          letterSpacing: 0.1,
        }}>
          {title}
        </Text>
      </View>
    </View>
  );
};

export const BoldTemplate: React.FC<TemplateProps> = ({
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
  themeColor = '#2563eb',
  fontFamily = 'Roboto',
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

  // Bold template uses theme color for bullets
  const bulletColor = themeColor;

  return (
    <Page size="A4" style={{ fontFamily, color: '#111827', position: 'relative' }}>
      {/* Full-height left accent bar - 12px wide, themeColor, absolute positioned */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: 12,
        backgroundColor: themeColor
      }} />

      {/* Main content area - padding to clear accent bar */}
      <View style={{ paddingLeft: 24, paddingRight: 24, paddingTop: 32, paddingBottom: 32 }}>
        {/* Bold Header - left aligned with name, title, contact info */}
        <BoldHeader
          displayName={resolvedHeader.displayName}
          title={resolvedHeader.title}
          company={resolvedHeader.company}
          contacts={resolvedHeader.contacts}
          themeColor={themeColor}
        />

        {/* Section content - single column with bold section headers */}
        {visibleSections.map((section, idx) => {
          // Bold section header for each section
          const sectionHeader = (
            <BoldSectionHeader
              key={`header-${idx}`}
              title={section.title}
              themeColor={themeColor}
            />
          );

          if (section.title === WORK_HISTORY_TITLE) {
            return (
              <View key={idx}>
                {sectionHeader}
                <ExperienceSection
                  tw={tw}
                  themeColor={themeColor}
                  workHistory={workHistory}
                  bulletColor={bulletColor}
                  sectionVariant="modern"
                />
              </View>
            );
          }

          if (section.title === 'Projects') {
            return (
              <View key={idx}>
                {sectionHeader}
                <ProjectsSection
                  tw={tw}
                  themeColor={themeColor}
                  projects={projects}
                  bulletColor={bulletColor}
                  sectionVariant="modern"
                />
              </View>
            );
          }

          if (section.title === 'Education') {
            return (
              <View key={idx}>
                {sectionHeader}
                <EducationSection
                  tw={tw}
                  themeColor={themeColor}
                  education={education}
                  sectionVariant="modern"
                />
              </View>
            );
          }

          if (section.title === 'Skills') {
            return (
              <View key={idx}>
                {sectionHeader}
                <SkillsSection
                  tw={tw}
                  themeColor={themeColor}
                  skills={skills}
                  sectionVariant="modern"
                />
              </View>
            );
          }

          if (section.title === 'Training' || section.title === 'Certifications') {
            return (
              <View key={idx}>
                {sectionHeader}
                <TrainingSection
                  tw={tw}
                  themeColor={themeColor}
                  training={training}
                  bulletColor={bulletColor}
                  sectionVariant="modern"
                />
              </View>
            );
          }

          const bullets = sectionBullets.get(section.title) ?? [];
          return (
            <View key={idx}>
              {sectionHeader}
              <BulletSection
                tw={tw}
                themeColor={bulletColor}
                title={section.title}
                bullets={bullets}
                sectionVariant="modern"
              />
            </View>
          );
        })}
      </View>
    </Page>
  );
};

export default BoldTemplate;
