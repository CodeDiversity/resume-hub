import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ResumePDF from '@/features/resumes/components/ResumePDF';
import {
  buildResumeRenderModel,
  WORK_HISTORY_TITLE,
} from '@/features/resumes/utils/resumeRenderModel';
import { formatDate } from '@/utils/dateFormatter';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import type { Bullet } from '@/services/bullets';
import type { ResumeSection } from '@/services/resumes';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryWithBullets } from '@/services/workHistory';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface PublicResumeUser {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface PublicResumeData {
  id: string;
  name: string;
  sections: ResumeSection[];
  selectedBullets: string[];
  user?: PublicResumeUser;
  job?: Job;
  bullets?: Bullet[];
  workHistory?: WorkHistoryWithBullets[];
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
}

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

export default function PublicResumeView() {
  const { slug } = useParams<{ slug: string }>();
  const [resume, setResume] = useState<PublicResumeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchPublicResume() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE}/public/resumes/${slug ?? ''}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('not_found');
          }
          throw new Error('request_failed');
        }

        const data = (await response.json()) as Partial<PublicResumeData>;
        if (isMounted) {
          setResume({
            id: data.id ?? '',
            name: data.name ?? 'Public Resume',
            sections: Array.isArray(data.sections) ? data.sections : [],
            selectedBullets: Array.isArray(data.selectedBullets)
              ? data.selectedBullets
              : [],
            user: data.user,
            job: data.job,
            bullets: Array.isArray(data.bullets) ? data.bullets : [],
            workHistory: Array.isArray(data.workHistory) ? data.workHistory : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            skills: Array.isArray(data.skills) ? data.skills : [],
            education: Array.isArray(data.education) ? data.education : [],
            training: Array.isArray(data.training) ? data.training : [],
          });
        }
      } catch (err) {
        if (!isMounted) {
          return;
        }

        if (err instanceof Error && err.message === 'not_found') {
          setError('Resume Not Found or Private');
          return;
        }

        setError('Unable to load public resume');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchPublicResume();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const fullName = resume?.user?.fullName ?? resume?.name ?? 'Public Resume';
  const email = resume?.user?.email;
  const phone = resume?.user?.phone;
  const address = resume?.user?.address;
  const hasContactDetails = Boolean(email || phone || address);

  const renderModel = useMemo(
    () =>
      buildResumeRenderModel({
        sections: resume?.sections ?? [],
        bullets: resume?.bullets ?? [],
        workHistory: resume?.workHistory ?? [],
        skills: resume?.skills ?? [],
        projects: resume?.projects ?? [],
      }),
    [
      resume?.sections,
      resume?.bullets,
      resume?.workHistory,
      resume?.skills,
      resume?.projects,
    ],
  );

  const publicPdfDocument = useMemo(
    () => (
      <ResumePDF
        name={fullName}
        job={resume?.job}
        bullets={resume?.bullets ?? []}
        sections={resume?.sections ?? []}
        workHistory={resume?.workHistory ?? []}
        projects={resume?.projects ?? []}
        skills={resume?.skills ?? []}
        education={resume?.education ?? []}
        training={resume?.training ?? []}
      />
    ),
    [
      fullName,
      resume?.job,
      resume?.bullets,
      resume?.sections,
      resume?.workHistory,
      resume?.projects,
      resume?.skills,
      resume?.education,
      resume?.training,
    ],
  );

  return (
    <Box sx={{ px: 2, py: 4 }}>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>{`${fullName} - Public Resume`}</title>
      </Helmet>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && error && (
        <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
          <Typography variant="h5">{error}</Typography>
        </Paper>
      )}

      {!isLoading && !error && resume && (
        <Paper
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
          <Stack spacing={2}>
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
                {resume.name}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: `${RESUME_STYLES.FONT_SIZES.SMALL}px`,
                  color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
                }}
              >
                {fullName}
              </Typography>
              {resume.job && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: 0.5,
                    fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                    color: RESUME_STYLES.COLORS.TEXT_MUTED,
                  }}
                >
                  Target: {resume.job.title} at {resume.job.company}
                </Typography>
              )}
            </Box>

            {hasContactDetails && (
              <Stack
                spacing={0.5}
                data-testid="public-contact-section"
                aria-label="Public contact details"
              >
                {email && <Typography>{email}</Typography>}
                {phone && <Typography>{phone}</Typography>}
                {address && <Typography>{address}</Typography>}
              </Stack>
            )}

            <Box>
              <PDFDownloadLink
                document={publicPdfDocument}
                fileName={`${resume.name.replace(/\s+/g, '-').toLowerCase()}-public-resume.pdf`}
              >
                {({ loading }) =>
                  loading
                    ? 'Preparing Public Resume PDF...'
                    : 'Download Public Resume PDF'
                }
              </PDFDownloadLink>
            </Box>

            {renderModel.visibleSections.map((section) => {
              if (section.title === WORK_HISTORY_TITLE) {
                return (
                  <Box
                    key={section.title}
                    sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                  >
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
                    {renderModel.workHistory.map((job) => (
                      <Box key={job.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                          }}
                        >
                          {job.company} - {job.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            mb: 0.5,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                            color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
                          }}
                        >
                          {formatDate(job.startDate)} -{' '}
                          {job.endDate ? formatDate(job.endDate) : 'Present'}
                        </Typography>
                        <List dense disablePadding>
                          {job.bullets.map((bullet) => (
                            <ListItem key={bullet.id} disablePadding sx={{ alignItems: 'flex-start' }}>
                              <ListItemText
                                primary={`• ${bullet.text}`}
                                primaryTypographyProps={{
                                  sx: { fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` },
                                }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    ))}
                  </Box>
                );
              }

              if (section.title === 'Projects') {
                return (
                  <Box
                    key={section.title}
                    sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                  >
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
                    {renderModel.projects.map((project) => (
                      <Box key={project.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                          }}
                        >
                          {project.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            mb: 0.5,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px`,
                            color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
                          }}
                        >
                          {formatDate(project.startDate)} -{' '}
                          {project.endDate ? formatDate(project.endDate) : 'Present'}
                        </Typography>
                        {project.description && (
                          <Typography
                            variant="body2"
                            sx={{ mb: 0.5, fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}
                          >
                            {project.description}
                          </Typography>
                        )}
                        <List dense disablePadding>
                          {(project.highlights ?? []).map((highlight, index) => (
                            <ListItem key={`${project.id}-${index}`} disablePadding>
                              <ListItemText
                                primary={`• ${highlight}`}
                                primaryTypographyProps={{
                                  sx: { fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` },
                                }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    ))}
                  </Box>
                );
              }

              if (section.title === 'Skills') {
                const groupedSkills = groupSkillsByCategory(renderModel.skills);
                return (
                  <Box
                    key={section.title}
                    sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                  >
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
                      <Typography
                        key={category}
                        variant="body2"
                        sx={{ mb: 0.5, fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}
                      >
                        <strong>{category}:</strong>{' '}
                        {categorySkills.map((skill) => skill.name).join(', ')}
                      </Typography>
                    ))}
                  </Box>
                );
              }

              if (section.title === 'Education') {
                return (
                  <Box
                    key={section.title}
                    sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                  >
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
                    {(resume.education ?? []).map((entry) => (
                      <Box key={entry.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                          }}
                        >
                          {entry.institution}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}
                        >
                          {entry.degree} in {entry.fieldOfStudy}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                );
              }

              if (section.title === 'Training') {
                return (
                  <Box
                    key={section.title}
                    sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                  >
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
                    {(resume.training ?? []).map((entry) => (
                      <Box key={entry.id} sx={{ mb: `${RESUME_STYLES.SPACING.ITEM_MB}px` }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            fontSize: `${RESUME_STYLES.FONT_SIZES.SUBTITLE}px`,
                          }}
                        >
                          {entry.courseName}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` }}
                        >
                          {entry.provider}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                );
              }

              const sectionBullets = renderModel.sectionBullets.get(section.title) ?? [];
              return (
                <Box
                  key={section.title}
                  sx={{ mb: `${RESUME_STYLES.SPACING.SECTION_MB}px` }}
                >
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
                      <ListItem key={bullet.id} disablePadding>
                        <ListItemText
                          primary={`• ${bullet.text}`}
                          primaryTypographyProps={{
                            sx: { fontSize: `${RESUME_STYLES.FONT_SIZES.BODY}px` },
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              );
            })}
          </Stack>
        </Paper>
      )}
    </Box>
  );
}
