/**
 * Modern HTML Template
 *
 * HTML/Tailwind implementation of the Modern resume template.
 * Features a contemporary design with accent colors and modern typography.
 */

import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface ModernHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

export const ModernHtml: React.FC<ModernHtmlProps> = ({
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
      color: '#1f2937',
      lineHeight: 1.6,
      backgroundColor: '#ffffff',
    },
    header: {
      marginBottom: '32px',
    },
    name: {
      fontSize: '32px',
      fontWeight: 700,
      marginBottom: '4px',
      letterSpacing: '-0.03em',
      color: '#111827',
    },
    contact: {
      fontSize: '12px',
      color: '#6b7280',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    jobTitle: {
      fontSize: '16px',
      fontWeight: 500,
      color: themeColor,
      marginBottom: '8px',
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: 700,
      color: themeColor,
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.12em',
    },
    jobEntry: {
      marginBottom: '20px',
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
  };

  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  return (
    <div style={styles.container} className="p-0 max-w-4xl mx-auto">
      <header style={styles.header}>
        {resolvedHeader.displayName && (
          <h1 style={styles.name}>{resolvedHeader.displayName}</h1>
        )}
        {resolvedHeader.title && (
          <div style={styles.jobTitle}>
            {resolvedHeader.title}
            {resolvedHeader.company && ` at ${resolvedHeader.company}`}
          </div>
        )}
        {/* Accent underline */}
        <div style={{
          height: 2,
          backgroundColor: themeColor,
          marginTop: 6,
          marginBottom: 12,
          width: 48,
        }} />
        {resolvedHeader.contacts.length > 0 && (
          <div style={styles.contact}>
            {resolvedHeader.contacts.map((contact, index) => (
              <React.Fragment key={contact.key}>
                {contact.href ? (
                  <a
                    href={contact.href}
                    target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
                    rel={contact.key === 'linkedin' || contact.key === 'website' ? 'noreferrer' : undefined}
                    style={{ color: '#6b7280', textDecoration: 'none' }}
                  >
                    {contact.text}
                  </a>
                ) : (
                  <span style={{ color: '#6b7280' }}>{contact.text}</span>
                )}
                {index < resolvedHeader.contacts.length - 1 && (
                  <span style={{ color: '#d1d5db', margin: '0 8px' }}>|</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {visibleSections.map((section, idx) => {
        if (section.title === WORK_HISTORY_TITLE) {
          return (
            <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4px',
                    height: '20px',
                    backgroundColor: themeColor,
                    borderRadius: '2px',
                  }}
                />
                {section.title}
              </h2>
              {workHistory.map((item) => (
                <div key={item.id} style={styles.jobEntry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={styles.company}>
                      {item.title}
                      {item.company && ` at ${item.company}`}
                    </div>
                    <div style={styles.date}>
                      {formatDate(item.startDate)} - {item.endDate ? formatDate(item.endDate) : 'Present'}
                    </div>
                  </div>
                  <ul style={{ marginTop: '8px', paddingLeft: '20px', marginBottom: 0 }}>
                    {item.bullets?.map((bullet) => (
                      <li key={bullet.id} style={styles.bullet}>
                        {bullet.text}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Projects') {
          return (
            <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4px',
                    height: '20px',
                    backgroundColor: themeColor,
                    borderRadius: '2px',
                  }}
                />
                Projects
              </h2>
              {projects.map((project) => (
                <div key={project.id} style={styles.jobEntry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={styles.company}>{project.name}</div>
                    <div style={styles.date}>
                      {project.startDate && formatDate(project.startDate)}
                      {project.startDate && project.endDate && ' - '}
                      {project.endDate ? formatDate(project.endDate) : project.startDate ? 'Present' : ''}
                    </div>
                  </div>
                  {project.description && (
                    <p style={{ ...styles.bullet, marginTop: '4px' }}>{project.description}</p>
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

        if (section.title === 'Skills') {
          return (
            <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4px',
                    height: '20px',
                    backgroundColor: themeColor,
                    borderRadius: '2px',
                  }}
                />
                Skills
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {skills.map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    style={{
                      backgroundColor: `${themeColor}15`,
                      color: themeColor,
                      padding: '4px 12px',
                      borderRadius: '16px',
                      fontSize: '13px',
                      fontWeight: 500,
                    }}
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </section>
          );
        }

        if (section.title === 'Education') {
          return (
            <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4px',
                    height: '20px',
                    backgroundColor: themeColor,
                    borderRadius: '2px',
                  }}
                />
                Education
              </h2>
              {education.map((entry) => (
                <div key={entry.id} style={{ ...styles.jobEntry, marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
            <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4px',
                    height: '20px',
                    backgroundColor: themeColor,
                    borderRadius: '2px',
                  }}
                />
                {section.title}
              </h2>
              {training.map((entry) => (
                <div key={entry.id} style={{ ...styles.jobEntry, marginBottom: '12px' }}>
                  <div style={styles.company}>{entry.courseName}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>{entry.provider}</div>
                </div>
              ))}
            </section>
          );
        }

        const bullets = sectionBullets.get(section.title) ?? [];
        if (bullets.length === 0) return null;

        return (
          <section key={idx} style={{ padding: '0 32px', marginBottom: '24px' }}>
            <h2 style={styles.sectionTitle}>
              <span
                style={{
                  display: 'inline-block',
                  width: '4px',
                  height: '20px',
                  backgroundColor: themeColor,
                  borderRadius: '2px',
                }}
              />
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
  );
};

export default ModernHtml;
