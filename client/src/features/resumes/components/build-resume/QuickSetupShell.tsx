import { useState } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Typography,
  Stack,
  Button,
  Paper,
  Alert,
  Chip,
  alpha,
} from '@mui/material';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import SkillsCard from './SectionCards/SkillsCard';
import ProjectsCard from './SectionCards/ProjectsCard';
import { getProfile } from '@/services/profile';
import {
  DEFAULT_SECTIONS,
  DEFAULT_STYLING,
} from '@/features/resumes/utils/workflowUtils';
import {
  createEmptyCoverLetterDraft,
  type ResumeBuilderDraft,
} from '@/features/resumes/components/build-resume/types';

export default function QuickSetupShell() {
  const { actions } = useResumeBuilderDraft(undefined);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState('');
  const [showProfileError, setShowProfileError] = useState(false);

  const { data: jobs = [] } = useGetJobsQuery();

  const handleJobChange = (jobId: string) => {
    const resolvedJobId = jobId || null;
    setSelectedJobId(resolvedJobId);
    if (resolvedJobId) {
      const job = jobs.find((j) => j.id === resolvedJobId);
      if (job) {
        setResumeName(job.company);
      }
    }
    // When cleared, leave resumeName as-is (manual override persists)
  };

  const handleStartBuilding = async () => {
    setShowProfileError(false);

    let header = {
      headerDisplayName: '',
      headerTitle: '',
      headerEmail: '',
      headerPhone: '',
      headerLinkedIn: '',
      headerWebsite: '',
      headerLocation: '',
    };

    try {
      const profile = await getProfile();
      header = {
        headerDisplayName: profile.fullName ?? '',
        headerEmail: profile.email ?? '',
        headerPhone: profile.phone ?? '',
        headerLinkedIn: profile.linkedInUrl ?? '',
        headerWebsite: profile.portfolioUrl ?? '',
        headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
      };
    } catch {
      setShowProfileError(true);
    }

    const preconfiguredDraft: ResumeBuilderDraft = {
      currentStep: 'review-export',
      metadata: { name: resumeName, jobId: selectedJobId },
      header,
      selections: {
        bulletIds: [],
        workHistoryBulletIds: [],
        skillIds: [],
        projectIds: [],
      },
      sections: DEFAULT_SECTIONS,
      styling: DEFAULT_STYLING,
      coverLetter: createEmptyCoverLetterDraft(),
      bulletOverrides: {},
    };

    actions.setDraft(preconfiguredDraft);
    actions.setStep('review-export');
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
      <Box sx={{ maxWidth: 600, mx: 'auto', px: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Quick Setup
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4 }}>
          Configure your resume in seconds
        </Typography>

        {showProfileError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Could not load profile. Contact info will be empty — you can add it on
            the next step.
          </Alert>
        )}

        <Stack spacing={3}>
          <TextField
            select
            label="Target Job"
            value={selectedJobId ?? ''}
            onChange={(event) => handleJobChange(event.target.value)}
            fullWidth
          >
            <MenuItem value="">No specific job</MenuItem>
            {jobs.map((job) => (
              <MenuItem key={job.id} value={job.id}>
                {job.title} at {job.company}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Resume Name"
            value={resumeName}
            onChange={(e) => setResumeName(e.target.value)}
            fullWidth
            helperText="Auto-filled from job — edit anytime"
          />

          {/* Section toggle cards */}
          <Stack spacing={2}>
            {/* Work History card - created in plan 138-03 */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderColor: (theme) => alpha(theme.palette.primary.main, 0.16),
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                Work History
              </Typography>
              <Chip label="All included" size="small" color="primary" />
            </Paper>
            <ProjectsCard />
            <SkillsCard />
          </Stack>

          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleStartBuilding}
            sx={{ mt: 2 }}
          >
            Start Building
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
