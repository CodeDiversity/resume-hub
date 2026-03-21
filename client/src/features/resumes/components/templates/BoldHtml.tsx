/**
 * Bold HTML Template
 *
 * HTML implementation of the Bold resume template.
 * Features a strong left accent bar with high-contrast typography and left-aligned header.
 */

import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface BoldHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

export const BoldHtml: React.FC<BoldHtmlProps> = ({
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
  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  const styles = {
    container: {
      fontFamily: fontFamily,
      color: '#111827',
      lineHeight: 1.5,
      backgroundColor: '#ffffff',
      position: 'relative' as const,
      minHeight: '100vh',
    },
    accentBar: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      bottom: 0,
      width: '12px',
      backgroundColor: themeColor,
    },
    content: {
      paddingLeft: '24px',
      paddingRight: '24px',
      paddingTop: '32px',
      paddingBottom: '32px',
    },
    header: {
      marginBottom: '24px',
    },
    name: {
      fontSize: '28px',
      fontWeight: 700,
      color: '#111827',
      lineHeight: 1.1,
      marginBottom: '4px',
    },
    title: {
      fontSize: '14px',
      color: themeColor,
      marginBottom: '8px',
    },
    contactRow: {
      display: 'flex' as const,
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      marginTop: '6px',
    },
    contactItem: {
      fontSize: '10px',
      color: '#6b7280',
    },
    contactSeparator: {
      fontSize: '10px',
      color: '#d1d5db',
      marginHorizontal: '8px',
    },
    sectionHeader: {
      display: 'flex' as const,
      alignItems: 'center' as const,
      fontSize: '14px',
      fontWeight: 700,
      color: themeColor,
      textTransform: 'uppercase' as const,
      letterSpacing: '0.1em',
      borderBottom: '1px solid #e5e7eb',
      paddingBottom: '6px',
      marginBottom: '14px',
      marginTop: '20px',
    },
    sectionAccent: {
      width: '4px',
      height: '18px',
      backgroundColor: themeColor,
      marginRight: '8px',
      borderRadius: '2px',
    },
    sectionContainer: {
      marginBottom: '24px',
    },
    jobEntry: {
      marginBottom: '16px',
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
      marginBottom: '6px',
    },
    bulletMarker: {
      color: themeColor,
      marginRight: '8px',
    },
    projectHeader: {
      display: 'flex' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      marginBottom: '4px',
    },
    skillPill: {
      display: 'inline-block',
      backgroundColor: `${themeColor}26`,
      color: themeColor,
      borderRadius: '10px',
      padding: '4px 10px',
      fontSize: '13px',
      marginRight: '8px',
      marginBottom: '4px',
    },
    educationEntry: {
      marginBottom: '16px',
    },
    trainingEntry: {
      marginBottom: '12px',
    },
    bulletList: {
      paddingLeft: '20px',
      margin: 0,
    },
  };

  return (
    <div style={styles.container}>
      {/* Full-height left accent bar - 12px wide, themeColor, absolute positioned */}
      <div style={styles.accentBar} />

      {/* Main content area - padding to clear accent bar */}
      <div style={styles.content}>
        {/* Header block - left aligned */}
        <header style={styles.header}>
          {resolvedHeader.displayName && (
            <h1 style={styles.name}>{resolvedHeader.displayName}</h1>
          )}
          {resolvedHeader.title && (
            <div style={styles.title}>
              {resolvedHeader.title}
              {resolvedHeader.company && ` at ${resolvedHeader.company}`}
            </div>
          )}
          {/* Contact info - 10px, pipe-separated, left aligned row */}
          {resolvedHeader.contacts.length > 0 && (
            <div style={styles.contactRow}>
              {resolvedHeader.contacts.map((contact, index) => (
                <React.Fragment key={contact.key}>
                  {contact.href ? (
                    <a
                      href={contact.href}
                      target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
                      rel={contact.key === 'linkedin' || contact.key === 'website' ? 'noreferrer' : undefined}
                      style={{ ...styles.contactItem, textDecoration: 'none' }}
                    >
                      {contact.text}
                    </a>
                  ) : (
                    <span style={styles.contactItem}>{contact.text}</span>
                  )}
                  {index < resolvedHeader.contacts.length - 1 && (
                    <span style={styles.contactSeparator}>|</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </header>

        {/* Sections - single column with bold section headers */}
        {visibleSections.map((section, idx) => {
          if (section.title === WORK_HISTORY_TITLE) {
            return (
              <section key={idx} style={styles.sectionContainer}>
                <h2 style={styles.sectionHeader}>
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
                      <ul style={styles.bulletList}>
                        {item.bullets.map((bullet) => (
                          <li key={bullet.id} style={styles.bullet}>
                            <span style={styles.bulletMarker}>-</span>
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
              <section key={idx} style={styles.sectionContainer}>
                <h2 style={styles.sectionHeader}>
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
                      <ul style={styles.bulletList}>
                        {project.highlights.map((highlight, hIdx) => (
                          <li key={hIdx} style={styles.bullet}>
                            <span style={styles.bulletMarker}>-</span>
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

          if (section.title === 'Skills') {
            return (
              <section key={idx} style={styles.sectionContainer}>
                <h2 style={styles.sectionHeader}>
                  <span style={styles.sectionAccent} />
                  Skills
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {skills.length > 0 ? (
                    skills.map((skill) => (
                      <span key={skill.id} style={styles.skillPill}>
                        {skill.name}
                      </span>
                    ))
                  ) : (
                    <span style={{ ...styles.contactItem, color: '#9ca3af' }}>
                      No skills added
                    </span>
                  )}
                </div>
              </section>
            );
          }

          if (section.title === 'Education') {
            return (
              <section key={idx} style={styles.sectionContainer}>
                <h2 style={styles.sectionHeader}>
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
              <section key={idx} style={styles.sectionContainer}>
                <h2 style={styles.sectionHeader}>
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
            <section key={idx} style={styles.sectionContainer}>
              <h2 style={styles.sectionHeader}>
                <span style={styles.sectionAccent} />
                {section.title}
              </h2>
              <ul style={styles.bulletList}>
                {bullets.map((bullet) => (
                  <li key={bullet.id} style={styles.bullet}>
                    <span style={styles.bulletMarker}>-</span>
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

export default BoldHtml;
