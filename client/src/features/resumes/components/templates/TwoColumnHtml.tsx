/**
 * Two-Column HTML Template
 *
 * HTML implementation of the Two-Column resume template.
 * Features a sidebar with name, contact info, and skills on the left,
 * and main content sections on the right.
 */

import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface TwoColumnHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

export const TwoColumnHtml: React.FC<TwoColumnHtmlProps> = ({
  name,
  email,
  phone,
  address,
  header,
  job,
  visibleSections,
  sectionBullets,
  workHistory,
  skills = [],
  projects = [],
  education = [],
  training = [],
  themeColor = '#2563eb',
  fontFamily = 'Inter',
}) => {
  const styles = {
    container: {
      fontFamily: fontFamily,
      color: '#111827',
      lineHeight: 1.6,
      backgroundColor: '#ffffff',
      display: 'flex' as const,
      flexDirection: 'row' as const,
      width: '100%',
      minHeight: '100vh',
    },
    sidebarContainer: {
      width: '30%',
      backgroundColor: '#f3f4f6',
      padding: '20px',
      display: 'flex' as const,
      flexDirection: 'column' as const,
      gap: '0px',
      alignSelf: 'stretch' as const,
      minWidth: 0,
    },
    sidebarName: {
      fontSize: '20px',
      fontWeight: 700,
      color: themeColor,
      marginBottom: '4px',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    sidebarTitle: {
      fontSize: '11px',
      color: '#4b5563',
      marginBottom: '16px',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    contactItem: {
      fontSize: '9px',
      color: '#6b7280',
      marginBottom: '4px',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    contactLink: {
      fontSize: '9px',
      color: '#6b7280',
      textDecoration: 'none',
      marginBottom: '4px',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    sidebarSectionTitle: {
      fontSize: '10px',
      fontWeight: 700,
      color: themeColor,
      marginBottom: '8px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.08em',
    },
    skillPill: {
      display: 'inline-block',
      backgroundColor: `${themeColor}20`,
      color: themeColor,
      paddingTop: '3px',
      paddingBottom: '3px',
      paddingLeft: '8px',
      paddingRight: '8px',
      borderRadius: '10px',
      marginRight: '4px',
      marginBottom: '4px',
      fontSize: '8px',
      fontWeight: 500,
    },
    mainContainer: {
      width: '70%',
      padding: '20px',
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: 700,
      color: themeColor,
      marginBottom: '16px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.12em',
      display: 'flex' as const,
      alignItems: 'center' as const,
      gap: '8px',
    },
    sectionAccent: {
      display: 'inline-block',
      width: '4px',
      height: '20px',
      backgroundColor: themeColor,
      borderRadius: '2px',
    },
    jobEntry: {
      marginBottom: '20px',
    },
    jobHeader: {
      display: 'flex' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      marginBottom: '4px',
    },
    company: {
      fontSize: '15px',
      fontWeight: 600,
      color: '#1f2937',
    },
    date: {
      fontSize: '13px',
      color: '#6b7280',
    },
    bullet: {
      fontSize: '14px',
      color: '#374151',
      marginBottom: '8px',
    },
    projectHeader: {
      display: 'flex' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      marginBottom: '4px',
    },
    educationEntry: {
      marginBottom: '16px',
    },
    trainingEntry: {
      marginBottom: '12px',
    },
  };

  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  // Filter out Skills section since it's shown in sidebar
  const mainColumnSections = visibleSections.filter(
    (section) => section.title !== 'Skills'
  );

  return (
    <div style={styles.container}>
      {/* Left Sidebar - 30% */}
      <div style={styles.sidebarContainer}>
        {resolvedHeader.displayName && (
          <h1 style={styles.sidebarName}>{resolvedHeader.displayName}</h1>
        )}
        {resolvedHeader.title && (
          <div style={styles.sidebarTitle}>
            {resolvedHeader.title}
            {resolvedHeader.company && ` at ${resolvedHeader.company}`}
          </div>
        )}

        {/* Contact info - vertical stack */}
        <div style={{ marginBottom: '20px' }}>
          {resolvedHeader.contacts.map((contact, index) => (
            <div key={index} style={{ marginBottom: '4px' }}>
              {contact.href ? (
                <a
                  href={contact.href}
                  target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
                  rel={contact.key === 'linkedin' || contact.key === 'website' ? 'noreferrer' : undefined}
                  style={styles.contactLink}
                >
                  {contact.text}
                </a>
              ) : (
                <span style={styles.contactItem}>{contact.text}</span>
              )}
            </div>
          ))}
        </div>

        {/* Skills section */}
        <div>
          <div style={styles.sidebarSectionTitle}>Skills</div>
          {skills.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap' as const }}>
              {skills.map((skill) => (
                <span
                  key={skill.id}
                  style={styles.skillPill}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          ) : (
            <span style={{ ...styles.contactItem, color: '#9ca3af' }}>
              No skills added
            </span>
          )}
        </div>
      </div>

      {/* Right Main Column - 70% */}
      <div style={styles.mainContainer}>
        {mainColumnSections.map((section, idx) => {
          if (section.title === WORK_HISTORY_TITLE) {
            return (
              <section key={idx} style={{ marginBottom: '24px' }}>
                <h2 style={styles.sectionTitle}>
                  <span style={styles.sectionAccent} />
                  {section.title}
                </h2>
                {workHistory.map((item) => (
                  <div key={item.id} style={styles.jobEntry}>
                    <div style={styles.jobHeader}>
                      <div style={styles.company}>
                        {item.title}
                        {item.company && ` at ${item.company}`}
                      </div>
                      <div style={styles.date}>
                        {formatDate(item.startDate)} - {item.endDate ? formatDate(item.endDate) : 'Present'}
                      </div>
                    </div>
                    {item.bullets && item.bullets.length > 0 && (
                      <ul style={{ marginTop: '8px', paddingLeft: '20px', marginBottom: 0 }}>
                        {item.bullets.map((bullet) => (
                          <li key={bullet.id} style={styles.bullet}>
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            );
          }

          if (section.title === 'Projects') {
            return (
              <section key={idx} style={{ marginBottom: '24px' }}>
                <h2 style={styles.sectionTitle}>
                  <span style={styles.sectionAccent} />
                  Projects
                </h2>
                {projects.map((project) => (
                  <div key={project.id} style={styles.jobEntry}>
                    <div style={styles.projectHeader}>
                      <div style={styles.company}>{project.name}</div>
                      <div style={styles.date}>
                        {project.startDate && formatDate(project.startDate)}
                        {project.startDate && project.endDate && ' - '}
                        {project.endDate
                          ? formatDate(project.endDate)
                          : project.startDate
                          ? 'Present'
                          : ''}
                      </div>
                    </div>
                    {project.description && (
                      <p style={{ ...styles.bullet, marginTop: '4px' }}>
                        {project.description}
                      </p>
                    )}
                    {project.highlights && project.highlights.length > 0 && (
                      <ul style={{ marginTop: '4px', paddingLeft: '20px', marginBottom: 0 }}>
                        {project.highlights.map((highlight, hIdx) => (
                          <li key={hIdx} style={styles.bullet}>
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            );
          }

          if (section.title === 'Education') {
            return (
              <section key={idx} style={{ marginBottom: '24px' }}>
                <h2 style={styles.sectionTitle}>
                  <span style={styles.sectionAccent} />
                  Education
                </h2>
                {education.map((entry) => (
                  <div key={entry.id} style={{ ...styles.educationEntry, marginBottom: '16px' }}>
                    <div style={styles.jobHeader}>
                      <div style={styles.company}>{entry.institution}</div>
                      {entry.startDate && (
                        <div style={styles.date}>
                          {formatDate(entry.startDate)}
                          {entry.endDate && ` - ${formatDate(entry.endDate)}`}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: '14px', color: '#4b5563', marginTop: '2px' }}>
                      {entry.degree}
                      {entry.fieldOfStudy && ` in ${entry.fieldOfStudy}`}
                    </div>
                  </div>
                ))}
              </section>
            );
          }

          if (section.title === 'Training' || section.title === 'Certifications') {
            return (
              <section key={idx} style={{ marginBottom: '24px' }}>
                <h2 style={styles.sectionTitle}>
                  <span style={styles.sectionAccent} />
                  {section.title}
                </h2>
                {training.map((entry) => (
                  <div key={entry.id} style={styles.trainingEntry}>
                    <div style={styles.company}>{entry.courseName}</div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {entry.provider}
                    </div>
                  </div>
                ))}
              </section>
            );
          }

          const bullets = sectionBullets.get(section.title) ?? [];
          if (bullets.length === 0) return null;

          return (
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span style={styles.sectionAccent} />
                {section.title}
              </h2>
              <ul style={{ paddingLeft: '20px', margin: 0 }}>
                {bullets.map((bullet) => (
                  <li key={bullet.id} style={styles.bullet}>
                    {bullet.text}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default TwoColumnHtml;
