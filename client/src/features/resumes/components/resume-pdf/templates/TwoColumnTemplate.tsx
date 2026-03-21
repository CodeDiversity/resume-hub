import React from 'react';
import { Page, View, Text, Link } from '@react-pdf/renderer';
import type { Skill } from '@/services/skills';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { createTw } from '@/features/resumes/components/resume-pdf/utils/tailwind';
import ExperienceSection from '@/features/resumes/components/resume-pdf/sections/ExperienceSection';
import ProjectsSection from '@/features/resumes/components/resume-pdf/sections/ProjectsSection';
import EducationSection from '@/features/resumes/components/resume-pdf/sections/EducationSection';
import BulletSection from '@/features/resumes/components/resume-pdf/sections/BulletSection';
import TrainingSection from '@/features/resumes/components/resume-pdf/sections/TrainingSection';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader, type TemplateHeaderContact } from '@/features/resumes/utils/templateHeader';

interface SidebarProps {
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
  skills: Skill[];
  themeColor?: string;
  fontFamily: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  displayName,
  title,
  company,
  contacts,
  skills,
  themeColor,
  fontFamily,
}) => {
  return (
    <View style={{ width: '30%', backgroundColor: '#f3f4f6', padding: 20, flexDirection: 'column' }}>
      {/* Name */}
      {displayName && (
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: themeColor, fontFamily, marginBottom: 4 }}>
          {displayName}
        </Text>
      )}

      {/* Title with company */}
      {title && (
        <Text style={{ fontSize: 11, color: '#4b5563', fontFamily, marginBottom: 16 }}>
          {title}{company && ` at ${company}`}
        </Text>
      )}

      {/* Contact info - vertical stack */}
      <View style={{ marginBottom: 20 }}>
        {contacts.map((contact, index) => (
          <View key={index} style={{ marginBottom: 4 }}>
            {contact.href ? (
              <Link
                src={contact.href}
                style={{ fontSize: 9, color: '#6b7280', fontFamily }}
              >
                {contact.text}
              </Link>
            ) : (
              <Text style={{ fontSize: 9, color: '#6b7280', fontFamily }}>
                {contact.text}
              </Text>
            )}
          </View>
        ))}
      </View>

      {/* Skills section */}
      <View>
        <Text style={{ fontSize: 10, fontWeight: 'bold', color: themeColor, fontFamily, marginBottom: 8 }}>
          Skills
        </Text>
        {skills.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {skills.map((skill) => (
              <View
                key={skill.id}
                style={{
                  backgroundColor: `${themeColor}20`,
                  paddingTop: 3,
                  paddingBottom: 3,
                  paddingLeft: 8,
                  paddingRight: 8,
                  borderRadius: 10,
                  marginRight: 4,
                  marginBottom: 4,
                }}
              >
                <Text style={{ color: themeColor, fontSize: 8, fontFamily, fontWeight: 500 }}>
                  {skill.name}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ fontSize: 9, color: '#9ca3af', fontFamily }}>
            No skills added
          </Text>
        )}
      </View>
    </View>
  );
};

export const TwoColumnTemplate: React.FC<TemplateProps> = ({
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

  // Two-column template uses themed color bullets
  const bulletColor = themeColor;

  return (
    <Page size="A4" style={{ fontFamily, color: '#111827' }}>
      {/* Two-column layout container */}
      <View style={{ flexDirection: 'row', width: '100%' }}>
        {/* Left Sidebar - 30% */}
        <Sidebar
          displayName={resolvedHeader.displayName}
          title={resolvedHeader.title}
          company={resolvedHeader.company}
          contacts={resolvedHeader.contacts}
          skills={skills}
          themeColor={themeColor}
          fontFamily={fontFamily}
        />

        {/* Right Main Column - 70% */}
        <View style={{ width: '70%', padding: 20 }}>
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
              // Skills are shown in sidebar, skip in main column
              return null;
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
        </View>
      </View>
    </Page>
  );
};

export default TwoColumnTemplate;
