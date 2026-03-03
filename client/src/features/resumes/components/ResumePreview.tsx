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
import type { Job } from '../../../services/jobs';
import type { Bullet } from '../../../services/bullets';
import type { Project } from '../../../services/projects';
import type { Skill } from '../../../services/skills';
import type { Education } from '../../../services/education';
import type { Training } from '../../../services/training';
import type { WorkHistoryWithBullets } from '../../../services/workHistory';
import { formatDate } from '../../../utils/dateFormatter';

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
}: ResumePreviewProps) {
  const bulletMap = new Map(bullets.map((b) => [b.id, b]));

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

  // Filter visible sections
  const visibleSections = sections.filter((section) => section.visible !== false);

  // Check if Projects, Skills, Education sections exist in visible sections
  const hasProjectsSection = visibleSections.some((s) => s.title === 'Projects');
  const hasSkillsSection = visibleSections.some((s) => s.title === 'Skills');
  const hasEducationSection = visibleSections.some((s) => s.title === 'Education');
  const hasTrainingSection = visibleSections.some((s) => s.title === 'Training');
  const hasWorkHistorySection = visibleSections.some((s) => s.title === 'Work History');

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
        <Typography variant="h6">Resume Preview</Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            maxWidth: 800,
            mx: 'auto',
            bgcolor: 'white',
            color: 'black',
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              {name || 'Your Name'}
            </Typography>
            <Typography variant="body2">
              your.email@example.com | (555) 123-4567 | Location, City
            </Typography>
            {job && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Target: {job.title} at {job.company}
              </Typography>
            )}
          </Box>

          {/* Sections */}
          {visibleSections.map((section, index) => {
            const sectionBullets = section.bulletIds
              .map((id) => bulletMap.get(id))
              .filter(Boolean) as Bullet[];

            // Render Projects section
            if (section.title === 'Projects' && hasProjectsSection && projects.length > 0) {
              return (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      borderBottom: '2px solid #333',
                      pb: 0.5,
                      mb: 1.5,
                    }}
                  >
                    Projects
                  </Typography>
                  {projects.map((project) => (
                    <Box key={project.id} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {project.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      {project.description && (
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          {project.description}
                        </Typography>
                      )}
                      {project.highlights && project.highlights.length > 0 && (
                        <List dense disablePadding>
                          {project.highlights.map((highlight, hIndex) => (
                            <ListItem key={hIndex} disablePadding sx={{ mb: 0.5 }}>
                              <ListItemText
                                primary={`• ${highlight}`}
                                primaryTypographyProps={{
                                  variant: 'body2',
                                  sx: { whiteSpace: 'pre-wrap' },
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
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      borderBottom: '2px solid #333',
                      pb: 0.5,
                      mb: 1.5,
                    }}
                  >
                    Skills
                  </Typography>
                  {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                    <Box key={category} sx={{ mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {category}:
                      </Typography>
                      <Typography variant="body2">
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
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      borderBottom: '2px solid #333',
                      pb: 0.5,
                      mb: 1.5,
                    }}
                  >
                    Education
                  </Typography>
                  {education.map((edu) => (
                    <Box key={edu.id} sx={{ mb: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {edu.institution}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      <Typography variant="body2">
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
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      borderBottom: '2px solid #333',
                      pb: 0.5,
                      mb: 1.5,
                    }}
                  >
                    Training
                  </Typography>
                  {training.map((t) => (
                    <Box key={t.id} sx={{ mb: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {t.courseName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
                        </Typography>
                      </Box>
                      <Typography variant="body2">
                        {t.provider}
                        {t.credential && ` | Credential: ${t.credential}`}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              );
            }

            // Render Work History section
            if (section.title === 'Work History' && hasWorkHistorySection && workHistory.length > 0) {
              const whSection = sections.find(s => s.title === 'Work History');
              const selectedBulletIds = new Set(whSection?.bulletIds || []);
              return (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      borderBottom: '2px solid #333',
                      pb: 0.5,
                      mb: 1.5,
                    }}
                  >
                    Work History
                  </Typography>
                  {workHistory.map((job) => {
                    // Filter bullets for this job that are selected in section
                    const jobBullets = job.bullets?.filter(b => selectedBulletIds.has(b.id)) || [];

                    return (
                      <Box key={job.id} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            {job.company} - {job.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
                          </Typography>
                        </Box>
                        {job.location && (
                          <Typography variant="body2" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                            {job.location}
                          </Typography>
                        )}
                        {jobBullets.map((bullet) => (
                          <Typography key={bullet.id} variant="body2" sx={{ ml: 2, mb: 0.25 }}>
                            • {bullet.text}
                          </Typography>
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
              <Box key={index} sx={{ mb: 3 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    borderBottom: '2px solid #333',
                    pb: 0.5,
                    mb: 1.5,
                  }}
                >
                  {section.title}
                </Typography>
                <List dense disablePadding>
                  {sectionBullets.map((bullet) => (
                    <ListItem key={bullet.id} disablePadding sx={{ mb: 1 }}>
                      <ListItemText
                        primary={`• ${bullet.text}`}
                        primaryTypographyProps={{
                          variant: 'body2',
                          sx: { whiteSpace: 'pre-wrap' },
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
              <Typography color="text.secondary">
                Select bullets to preview your resume
              </Typography>
            </Box>
          )}
        </Paper>
      </DialogContent>
    </Dialog>
  );
}
