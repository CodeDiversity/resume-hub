/**
 * Classic HTML Template
 *
 * HTML/Tailwind implementation of the Classic resume template.
 * Features a traditional layout with clear section separators and professional styling.
 */

import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface ClassicHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

const groupSkillsByCategory = (skills: { name: string; category?: string }[]) => {
  const grouped: Record<string, typeof skills> = {};
  skills.forEach((skill) => {
    const category = skill.category || 'Other';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(skill);
  });
  return grouped;
};

export const ClassicHtml: React.FC<ClassicHtmlProps> = ({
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
  themeColor = '#333333',
  fontFamily = 'Roboto',
}) => {
  const styles = {
    container: {
      fontFamily: fontFamily,
      color: '#1a1a1a',
      lineHeight: 1.5,
      backgroundColor: '#ffffff',
    },
    header: {
      borderBottom: `2px solid ${themeColor}`,
      paddingBottom: '20px',
      marginBottom: '28px',
      textAlign: 'center' as const,
    },
    name: {
      fontSize: '30px',
      fontWeight: 700,
      color: '#1a1a1a',
      marginBottom: '4px',
      letterSpacing: '-0.02em',
    },
    contact: {
      fontSize: '14px',
      color: '#4a4a4a',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    metaLabel: {
      fontSize: '11px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.24em',
      color: '#6b7280',
      marginBottom: '8px',
    },
    sectionTitle: {
      fontSize: '15px',
      fontWeight: 700,
      color: themeColor,
      borderBottom: `1px solid ${themeColor}`,
      paddingBottom: '6px',
      marginBottom: '14px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.12em',
    },
    jobTitle: {
      fontSize: '15px',
      fontWeight: 600,
      color: '#1a1a1a',
    },
    company: {
      fontSize: '14px',
      color: '#4a4a4a',
    },
    date: {
      fontSize: '13px',
      color: '#6a6a6a',
    },
    bullet: {
      fontSize: '14px',
      color: '#333333',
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
    <div style={styles.container} className="p-8 max-w-4xl mx-auto">
      <header style={styles.header}>
        <div style={styles.metaLabel}>Resume</div>
        {resolvedHeader.displayName && (
          <h1 style={styles.name}>{resolvedHeader.displayName}</h1>
        )}
        {resolvedHeader.contacts.length > 0 && (
          <div style={styles.contact}>
            {resolvedHeader.contacts.map((contact, index) => (
              <React.Fragment key={contact.key}>
                {contact.href ? (
                  <a
                    href={contact.href}
                    target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
                    rel={contact.key === 'linkedin' || contact.key === 'website' ? 'noreferrer' : undefined}
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {contact.text}
                  </a>
                ) : (
                  <span>{contact.text}</span>
                )}
                {index < resolvedHeader.contacts.length - 1 && <span> • </span>}
              </React.Fragment>
            ))}
          </div>
        )}
        {resolvedHeader.title && (
          <div style={{ marginTop: '8px', fontSize: '14px', color: '#4a4a4a' }}>
            {resolvedHeader.title}
            {resolvedHeader.company && ` at ${resolvedHeader.company}`}
          </div>
        )}
      </header>

      {visibleSections.map((section, idx) => {
        if (section.title === WORK_HISTORY_TITLE) {
          return (
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>{section.title}</h2>
              {workHistory.map((item) => (
                <div key={item.id} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div>
                      <div style={styles.jobTitle}>
                        {item.company} — {item.title}
                      </div>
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
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>Projects</h2>
              {projects.map((project) => (
                <div key={project.id} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div>
                      <div style={styles.jobTitle}>{project.name}</div>
                    </div>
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
          const groupedSkills = groupSkillsByCategory(skills);
          return (
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>Skills</h2>
              {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                <div key={category} style={{ marginBottom: '8px' }}>
                  <span style={{ fontWeight: 600 }}>{category}:</span>{' '}
                  <span style={{ color: '#333333' }}>
                    {categorySkills.map((s) => s.name).join(', ')}
                  </span>
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Education') {
          return (
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>Education</h2>
              {education.map((entry) => (
                <div key={entry.id} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div>
                      <div style={styles.jobTitle}>{entry.institution}</div>
                      <div style={{ fontSize: '14px', color: '#333333' }}>
                        {entry.degree}
                        {entry.fieldOfStudy && ` in ${entry.fieldOfStudy}`}
                      </div>
                    </div>
                    {entry.startDate && (
                      <div style={styles.date}>
                        {formatDate(entry.startDate)}
                        {entry.endDate && ` - ${formatDate(entry.endDate)}`}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Training' || section.title === 'Certifications') {
          return (
            <section key={idx} style={{ marginBottom: '24px' }}>
              <h2 style={styles.sectionTitle}>{section.title}</h2>
              {training.map((entry) => (
                <div key={entry.id} style={{ marginBottom: '12px' }}>
                  <div style={styles.jobTitle}>{entry.courseName}</div>
                  <div style={{ fontSize: '14px', color: '#4a4a4a' }}>{entry.provider}</div>
                </div>
              ))}
            </section>
          );
        }

        const bullets = sectionBullets.get(section.title) ?? [];
        if (bullets.length === 0) return null;

        return (
          <section key={idx} style={{ marginBottom: '24px' }}>
            <h2 style={styles.sectionTitle}>{section.title}</h2>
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

export default ClassicHtml;
