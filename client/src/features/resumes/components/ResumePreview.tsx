import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Job } from '@/services/jobs';
import type { Bullet } from '@/services/bullets';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryWithBullets } from '@/services/workHistory';
import { formatDate } from '@/utils/dateFormatter';
import { buildResumeRenderModel, WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import type { TemplateId, FontFamily, BulletOverrideMap } from '@/features/resumes/components/build-resume/types';

interface ResumePreviewProps {
  open: boolean;
  onClose: () => void;
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistoryWithBullets[];
  templateId?: TemplateId;
  themeColor?: string;
  fontFamily?: FontFamily;
  bulletOverrides?: BulletOverrideMap;
}

export default function ResumePreview({
  open,
  onClose,
  name,
  job,
  bullets,
  sections,
  projects = [],
  skills = [],
  education = [],
  training = [],
  workHistory = [],
  bulletOverrides = {},
}: ResumePreviewProps) {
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

  const renderModel = buildResumeRenderModel({ sections, bullets, workHistory, bulletOverrides });
  const visibleSections = renderModel.visibleSections;

  // Check if Projects, Skills, Education sections exist in visible sections
  const hasProjectsSection = visibleSections.some((s) => s.title === 'Projects');
  const hasSkillsSection = visibleSections.some((s) => s.title === 'Skills');
  const hasEducationSection = visibleSections.some((s) => s.title === 'Education');
  const hasTrainingSection = visibleSections.some((s) => s.title === 'Training');
  const hasWorkHistorySection = visibleSections.some((s) => s.title === WORK_HISTORY_TITLE);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '80vh' },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Resume Preview
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Paper
          variant="outlined"
          sx={{
            p: `${RESUME_STYLES.SPACING.PAGE_PADDING}px`,
            maxWidth: 800,
            mx: 'auto',
            bgcolor: 'white',
            color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
            fontFamily: RESUME_STYLES.FONT_FAMILY,
            '& .MuiTypography-root': {
              fontFamily: RESUME_STYLES.FONT_FAMILY,
            },
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: `${RESUME_STYLES.SPACING.HEADER_MB}px` }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                fontSize: `${RESUME_STYLES.FONT_SIZES.NAME}px`,
                mb: 0.5,
                color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
              }}
            >
              {name || 'Your Name'}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontSize: `${RESUME_STYLES.FONT_SIZES.SMALL}px`,
                color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
              }}
            >
              your.email@example.com | (555) 123-4567 | City, State
            </Typography>
            {job && (
              <Typography
                variant="body2"
                sx={{
                  mt: 0.5,
                  fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                  color: RESUME_STYLES.COLORS.TEXT_MUTED,
                }}
              >
                Target: {job.title} at {job.company}
              </Typography>
            )}
          </Box>

          {/* Sections */}
          {visibleSections.map((section, index) => {
            const sectionBullets = renderModel.sectionBullets.get(section.title) ?? [];

            // Render Projects section
            if (section.title === 'Projects' && hasProjectsSection && projects.length > 0) {
              return (
                <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                      borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                      pb: 0.5,
                      mb: 1,
                    }}
                  >
                    Projects
                  </Typography>
                  {projects.map((project) => (
                    <Box key={project.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px` }}
                        >
                          {project.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, color: RESUME_STYLES.COLORS.TEXT_SECONDARY }}
                        >
                          {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      {project.description && (
                        <Typography
                          variant="body2"
                          sx={{ mb: 0.5, fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}
                        >
                          {project.description}
                        </Typography>
                      )}
                      {project.highlights && project.highlights.length > 0 && (
                        <List dense disablePadding>
                          {project.highlights.map((highlight, hIndex) => (
                            <ListItem key={hIndex} disablePadding sx={{ mb: 0.25, alignItems: 'flex-start' }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  mr: 1,
                                  fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                                }}
                              >
                                {RESUME_STYLES.BULLET_SYMBOL}
                              </Typography>
                              <ListItemText
                                primary={highlight}
                                primaryTypographyProps={{
                                  variant: 'body2',
                                  sx: {
                                    whiteSpace: 'pre-wrap',
                                    fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                                  },
                                }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      )}
                    </Box>
                  ))}
                </Box>
              );
            }

            // Render Skills section
            if (section.title === 'Skills' && hasSkillsSection && skills.length > 0) {
              const groupedSkills = groupSkillsByCategory(skills);
              return (
                <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                      borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                      pb: 0.5,
                      mb: 1,
                    }}
                  >
                    Skills
                  </Typography>
                  {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                    <Box key={category} sx={{ mb: 0.5 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, display: 'inline' }}
                      >
                        {category}:{' '}
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, display: 'inline' }}>
                        {categorySkills.map((skill) => skill.name).join(', ')}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              );
            }

            // Render Education section
            if (section.title === 'Education' && hasEducationSection && education.length > 0) {
              return (
                <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                      borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                      pb: 0.5,
                      mb: 1,
                    }}
                  >
                    Education
                  </Typography>
                  {education.map((edu) => (
                    <Box key={edu.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px` }}
                        >
                          {edu.institution}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, color: RESUME_STYLES.COLORS.TEXT_SECONDARY }}
                        >
                          {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}>
                        {edu.degree} in {edu.fieldOfStudy}
                        {edu.gpa && ` | GPA: ${edu.gpa}`}
                        {edu.honors && ` | ${edu.honors}`}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              );
            }

            // Render Training section
            if (section.title === 'Training' && hasTrainingSection && training.length > 0) {
              return (
                <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                      borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                      pb: 0.5,
                      mb: 1,
                    }}
                  >
                    Training
                  </Typography>
                  {training.map((t) => (
                    <Box key={t.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px` }}
                        >
                          {t.courseName}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, color: RESUME_STYLES.COLORS.TEXT_SECONDARY }}
                        >
                          {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}>
                        {t.provider}
                        {t.credential && ` | Credential: ${t.credential}`}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              );
            }

            // Render Work History section
            if (section.title === WORK_HISTORY_TITLE && hasWorkHistorySection && renderModel.workHistory.length > 0) {
              return (
                <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                      borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                      pb: 0.5,
                      mb: 1,
                    }}
                  >
                    {WORK_HISTORY_TITLE}
                  </Typography>
                  {renderModel.workHistory.map((job) => {
                    const jobBullets = job.bullets;

                    return (
                      <Box key={job.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.25 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{ fontWeight: 700, fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px` }}
                          >
                            {job.company} - {job.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`, color: RESUME_STYLES.COLORS.TEXT_SECONDARY }}
                          >
                            {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
                          </Typography>
                        </Box>
                        {job.location && (
                          <Typography
                            variant="body2"
                            sx={{
                              display: 'block',
                              mb: 0.5,
                              fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                              color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
                            }}
                          >
                            {job.location}
                          </Typography>
                        )}
                        {jobBullets.map((bullet) => (
                          <Box key={bullet.id} sx={{ display: 'flex', alignItems: 'flex-start', mb: 0.25, ml: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                mr: 1,
                                fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                              }}
                            >
                              {RESUME_STYLES.BULLET_SYMBOL}
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}>
                              {bullet.text}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    );
                  })}
                </Box>
              );
            }

            // Render regular bullet sections
            if (sectionBullets.length === 0) return null;

            return (
              <Box key={index} sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    fontSize: `${RESUME_STYLES.FONT_SIZES.SECTION_TITLE}px`,
                    borderBottom: `1px solid ${RESUME_STYLES.COLORS.BORDER}`,
                    pb: 0.5,
                    mb: 1,
                  }}
                >
                  {section.title}
                </Typography>
                <List dense disablePadding>
                  {sectionBullets.map((bullet) => (
                    <ListItem key={bullet.id} disablePadding sx={{ mb: 0.5, alignItems: 'flex-start' }}>
                      <Typography
                        variant="body2"
                        sx={{
                          mr: 1,
                          fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                        }}
                      >
                        {RESUME_STYLES.BULLET_SYMBOL}
                      </Typography>
                      <ListItemText
                        primary={bullet.text}
                        primaryTypographyProps={{
                          variant: 'body2',
                          sx: {
                            whiteSpace: 'pre-wrap',
                            fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                          },
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            );
          })}

          {bullets.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography sx={{ color: RESUME_STYLES.COLORS.TEXT_SECONDARY }}>
                Select bullets to preview your resume
              </Typography>
            </Box>
          )}
        </Paper>
      </DialogContent>
    </Dialog>
  );
}
