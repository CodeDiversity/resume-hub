import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import type { Bullet } from '../../../services/bullets';
import type { Job } from '../../../services/jobs';
import type { Project } from '../../../services/projects';
import type { Skill } from '../../../services/skills';
import type { Education } from '../../../services/education';
import type { Training } from '../../../services/training';
import type { WorkHistory } from '../../../services/workHistory';
import { formatDate } from '../../../utils/dateFormatter';
import { buildResumeRenderModel, WORK_HISTORY_TITLE } from '../utils/resumeRenderModel';
import { RESUME_STYLES } from '../utils/resumeStyles';

// Register fonts
Font.register({
  family: RESUME_STYLES.FONT_FAMILY,
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: RESUME_STYLES.SPACING.PAGE_PADDING,
    fontFamily: RESUME_STYLES.FONT_FAMILY,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  header: {
    marginBottom: RESUME_STYLES.SPACING.HEADER_MB,
    textAlign: 'center',
  },
  name: {
    fontSize: RESUME_STYLES.FONT_SIZES.NAME,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contact: {
    fontSize: RESUME_STYLES.FONT_SIZES.SMALL,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  target: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    color: RESUME_STYLES.COLORS.TEXT_MUTED,
    marginTop: 4,
  },
  section: {
    marginBottom: RESUME_STYLES.SPACING.SECTION_MB,
  },
  sectionTitle: {
    fontSize: RESUME_STYLES.FONT_SIZES.SECTION_TITLE,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: RESUME_STYLES.COLORS.BORDER,
    paddingBottom: 4,
    marginBottom: 8,
  },
  bullet: {
    flexDirection: 'row',
    marginBottom: RESUME_STYLES.SPACING.BULLET_MB,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 10,
  },
  bulletText: {
    flex: 1,
    textAlign: 'justify',
  },
  // Project styles
  projectItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  projectName: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  projectDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  projectDescription: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  projectHighlight: {
    flexDirection: 'row',
    marginBottom: 2,
    paddingLeft: 8,
  },
  projectHighlightDot: {
    width: 8,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
  },
  projectHighlightText: {
    flex: 1,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    textAlign: 'justify',
  },
  // Skill styles
  skillCategory: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
  },
  skillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillItem: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    marginRight: 8,
    marginBottom: 4,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  skillSeparator: {
    marginRight: 8,
  },
  // Education styles
  educationItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  educationSchool: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  educationDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  educationDegree: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  // Training styles
  trainingItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  trainingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  trainingCourse: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  trainingDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  trainingProvider: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  // Work History styles
  workHistoryItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  workHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  workHistoryTitle: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  workHistoryDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  workHistoryLocation: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
});

interface ResumePDFProps {
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistory[];
}

export default function ResumePDF({ name, job, bullets, sections, projects = [], skills = [], education = [], training = [], workHistory = [] }: ResumePDFProps) {
  // Helper function to group skills by category
  const groupSkillsByCategory = (skills: Skill[]) => {
    const grouped: Record<string, Skill[]> = {};
    skills.forEach((skill) => {
      if (!grouped[skill.category]) {
        grouped[skill.category] = [];
      }
      grouped[skill.category].push(skill);
    });
    return grouped;
  };

  const renderModel = buildResumeRenderModel({ sections, bullets, workHistory, skills, projects });
  const visibleSections = renderModel.visibleSections;

  // Check if Projects, Skills, Education sections exist in visible sections
  const hasProjectsSection = visibleSections.some((s) => s.title === 'Projects');
  const hasSkillsSection = visibleSections.some((s) => s.title === 'Skills');
  const hasEducationSection = visibleSections.some((s) => s.title === 'Education');
  const hasTrainingSection = visibleSections.some((s) => s.title === 'Training');
  const hasWorkHistorySection = visibleSections.some((s) => s.title === WORK_HISTORY_TITLE);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{name || 'Your Name'}</Text>
          <Text style={styles.contact}>
            your.email@example.com | (555) 123-4567 | City, State
          </Text>
          {job && (
            <Text style={styles.target}>
              Target: {job.title} at {job.company}
            </Text>
          )}
        </View>

        {/* Sections */}
        {visibleSections.map((section, index) => {
          const sectionBullets = renderModel.sectionBullets.get(section.title) ?? [];

          // Render Projects section
          if (section.title === 'Projects' && hasProjectsSection && renderModel.projects.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Projects</Text>
                {renderModel.projects.map((project) => (
                  <View key={project.id} style={styles.projectItem}>
                    <View style={styles.projectHeader}>
                      <Text style={styles.projectName}>{project.name}</Text>
                      <Text style={styles.projectDate}>
                        {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
                      </Text>
                    </View>
                    {project.description && (
                      <Text style={styles.projectDescription}>{project.description}</Text>
                    )}
                    {project.highlights && project.highlights.length > 0 && (
                      <>
                        {project.highlights.map((highlight, hIndex) => (
                          <View key={hIndex} style={styles.projectHighlight}>
                            <Text style={styles.projectHighlightDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
                            <Text style={styles.projectHighlightText}>{highlight}</Text>
                          </View>
                        ))}
                      </>
                    )}
                  </View>
                ))}
              </View>
            );
          }

          // Render Skills section
          if (section.title === 'Skills' && hasSkillsSection && renderModel.skills.length > 0) {
            const groupedSkills = groupSkillsByCategory(renderModel.skills);
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Skills</Text>
                {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                  <View key={category} style={styles.skillCategory}>
                    <Text>{category}: </Text>
                    <View style={styles.skillList}>
                      {categorySkills.map((skill, skillIndex) => (
                        <Text key={skill.id} style={styles.skillItem}>
                          {skill.name}
                          {skillIndex < categorySkills.length - 1 ? ',' : ''}
                        </Text>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            );
          }

          // Render Education section
          if (section.title === 'Education' && hasEducationSection && education.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Education</Text>
                {education.map((edu) => (
                  <View key={edu.id} style={styles.educationItem}>
                    <View style={styles.educationHeader}>
                      <Text style={styles.educationSchool}>{edu.institution}</Text>
                      <Text style={styles.educationDate}>
                        {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
                      </Text>
                    </View>
                    <Text style={styles.educationDegree}>
                      {edu.degree} in {edu.fieldOfStudy}
                      {edu.gpa && ` | GPA: ${edu.gpa}`}
                      {edu.honors && ` | ${edu.honors}`}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }

          // Render Training section
          if (section.title === 'Training' && hasTrainingSection && training.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Training</Text>
                {training.map((t) => (
                  <View key={t.id} style={styles.trainingItem}>
                    <View style={styles.trainingHeader}>
                      <Text style={styles.trainingCourse}>{t.courseName}</Text>
                      <Text style={styles.trainingDate}>
                        {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
                      </Text>
                    </View>
                    <Text style={styles.trainingProvider}>
                      {t.provider}
                      {t.credential && ` | Credential: ${t.credential}`}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }

          // Render Work History section
          if (section.title === WORK_HISTORY_TITLE && hasWorkHistorySection && renderModel.workHistory.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>{WORK_HISTORY_TITLE}</Text>
                {renderModel.workHistory.map((job) => {
                  const jobBullets = job.bullets;

                  return (
                    <View key={job.id} style={styles.workHistoryItem}>
                      <View style={styles.workHistoryHeader}>
                        <Text style={styles.workHistoryTitle}>
                          {job.company} - {job.title}
                        </Text>
                        <Text style={styles.workHistoryDate}>
                          {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
                        </Text>
                      </View>
                      {job.location && (
                        <Text style={styles.workHistoryLocation}>{job.location}</Text>
                      )}
                      {jobBullets.map((bullet) => (
                        <View key={bullet.id} style={styles.bullet}>
                          <Text style={styles.bulletDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
                          <Text style={styles.bulletText}>{bullet.text}</Text>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            );
          }

          // Render regular bullet sections
          if (sectionBullets.length === 0) return null;

          return (
            <View key={index} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {sectionBullets.map((bullet) => (
                <View key={bullet.id} style={styles.bullet}>
                  <Text style={styles.bulletDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
                  <Text style={styles.bulletText}>{bullet.text}</Text>
                </View>
              ))}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}

