import { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Typography,
  Stack,
  Button,
  Alert,
} from '@mui/material';
import QuickSetupConfirmationDialog from './QuickSetupConfirmationDialog';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useGetSkillsQuery } from '@/features/skills/skillsApi';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import { useSmartDefaults, type SmartDefaultsSelections } from '@/features/resumes/hooks/useSmartDefaults';
import { SmartDefaultsProvider } from './SmartDefaultsContext';
import SkillsCard from './SectionCards/SkillsCard';
import ProjectsCard from './SectionCards/ProjectsCard';
import WorkHistoryCard from './SectionCards/WorkHistoryCard';
import CoverLetterCard from './SectionCards/CoverLetterCard';
import { getProfile } from '@/services/profile';
import { getProjects, type Project } from '@/services/projects';
import { getWorkHistoryList, type WorkHistoryWithBullets } from '@/services/workHistory';
import {
  DEFAULT_SECTIONS,
  DEFAULT_TEMPLATE_CONFIG,
} from '@/features/resumes/utils/workflowUtils';
import {
  createEmptyCoverLetterDraft,
  type ResumeBuilderDraft,
} from '@/features/resumes/components/build-resume/types';
import { useAppDispatch } from '@/app/hooks';
import { setQuickSetupSnapshot, setUndoExpiresAt, clearQuickSetupSnapshot } from '@/features/resumes/redux/builderSlice';

export default function QuickSetupShell() {
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const dispatch = useAppDispatch();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState('');
  const [showProfileError, setShowProfileError] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  // Smart defaults state
  const [allSkills, setAllSkills] = useState<Array<{ id: string; name: string }>>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [allBullets, setAllBullets] = useState<Array<{ id: string; text: string }>>([]);
  const [selectedJob, setSelectedJob] = useState<{ id: string; keywords?: Array<{ text: string; category: string; canonicalId: string }> } | null>(null);
  const [autoSelectedIds, setAutoSelectedIds] = useState<SmartDefaultsSelections>({
    skillIds: [],
    projectIds: [],
    bulletIds: [],
  });
  const [dataLoaded, setDataLoaded] = useState(false);

  const { data: jobs = [] } = useGetJobsQuery();
  const { data: skills } = useGetSkillsQuery();

  // Load all data on mount
  useEffect(() => {
    if (skills) {
      setAllSkills(skills.map(s => ({ id: s.id, name: s.name })));
    }
  }, [skills]);

  useEffect(() => {
    getProjects().then(setAllProjects).catch(() => setAllProjects([]));
  }, []);

  useEffect(() => {
    getWorkHistoryList().then((list: WorkHistoryWithBullets[]) => {
      const bullets = list.flatMap(w => (w as WorkHistoryWithBullets).bullets?.map((b: { id: string; text: string }) => ({ id: b.id, text: b.text })) || []);
      setAllBullets(bullets);
    }).catch(() => setAllBullets([]));
  }, []);

  // Mark data as loaded once we have skills, projects, and bullets
  useEffect(() => {
    if (allSkills.length > 0 || allProjects.length > 0 || allBullets.length > 0) {
      // Wait a tick for all three effects to settle
      const timer = setTimeout(() => setDataLoaded(true), 0);
      return () => clearTimeout(timer);
    }
  }, [allSkills.length, allProjects.length, allBullets.length]);

  // Wire useSmartDefaults hook (only after data is loaded)
  const { saveSelections } = useSmartDefaults({
    userId: '', // userId not needed for Phase 140 integration
    allSkills,
    allProjects,
    allBullets,
    selectedJob,
    onSelectionsChange: (selections) => {
      setAutoSelectedIds(selections);
      // Also update Redux for section cards
      actions.setSelectedSkillIds(selections.skillIds);
      actions.setSelectedProjectIds(selections.projectIds);
      actions.setWorkHistoryBulletIds(selections.bulletIds);
    },
  });

  const handleJobChange = (jobId: string) => {
    const resolvedJobId = jobId || null;
    setSelectedJobId(resolvedJobId);
    if (resolvedJobId) {
      const job = jobs.find((j) => j.id === resolvedJobId);
      if (job) {
        setResumeName(job.company);
        setSelectedJob({ id: job.id, keywords: job.keywords });
      }
    } else {
      setSelectedJob(null);
    }
    // When cleared, leave resumeName as-is (manual override persists)
  };

  const handleStartBuilding = async () => {
    setShowProfileError(false);

    // Save smart defaults selections before navigating (D-11)
    try {
      await saveSelections({
        skillIds: draft.selections?.skillIds ?? [],
        projectIds: draft.selections?.projectIds ?? [],
        bulletIds: draft.selections?.workHistoryBulletIds ?? [],
      });
    } catch (e) {
      // Non-blocking - log but continue
      console.warn('Failed to save last-used selections', e);
    }

    // D-01: Open confirmation modal instead of immediate navigation
    setConfirmDialogOpen(true);
  };

  const handleConfirm = async () => {
    // D-07: Snapshot current selections BEFORE dispatching configured draft
    const snapshot = {
      skillIds: draft.selections?.skillIds ?? [],
      projectIds: draft.selections?.projectIds ?? [],
      workHistoryBulletIds: draft.selections?.workHistoryBulletIds ?? [],
      coverLetterEnabled: draft.coverLetter?.enabled ?? false,
      resumeName,
      selectedJobId,
    };
    dispatch(setQuickSetupSnapshot(snapshot));

    // D-06, D-08: Start 30-second undo window
    dispatch(setUndoExpiresAt(Date.now() + 30000));

    // D-04: Close modal, dispatch draft and navigate
    setConfirmDialogOpen(false);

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
        workHistoryBulletIds: draft.selections?.workHistoryBulletIds ?? [],
        skillIds: draft.selections?.skillIds ?? [],
        projectIds: draft.selections?.projectIds ?? [],
      },
      sections: DEFAULT_SECTIONS,
      styling: DEFAULT_TEMPLATE_CONFIG,
      coverLetter: createEmptyCoverLetterDraft(),
      bulletOverrides: {},
    };

    actions.setDraft(preconfiguredDraft);
    actions.setStep('review-export');
  };

  const handleStartFresh = () => {
    // D-01: Reset all Quick Setup state
    setSelectedJobId(null);
    setResumeName('');
    actions.setSelectedSkillIds([]);
    actions.setSelectedProjectIds([]);
    actions.setWorkHistoryBulletIds([]);
    // D-13: Clear undo snapshot so user cannot undo past Start Fresh
    dispatch(clearQuickSetupSnapshot());
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
      <Box sx={{ maxWidth: 600, mx: 'auto', px: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
              Quick Setup
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              Configure your resume in seconds
            </Typography>
          </Box>
          <Button
            color="inherit"
            variant="text"
            size="small"
            onClick={handleStartFresh}
          >
            Start Fresh
          </Button>
        </Box>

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
          <SmartDefaultsProvider autoSelectedIds={autoSelectedIds} selectedJobTitle={selectedJob?.keywords?.[0]?.text}>
            <Stack spacing={2}>
              <WorkHistoryCard />
              <ProjectsCard />
              <SkillsCard />
              <CoverLetterCard />
            </Stack>
          </SmartDefaultsProvider>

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

      <QuickSetupConfirmationDialog
        open={confirmDialogOpen}
        skillCount={draft.selections?.skillIds?.length ?? 0}
        bulletCount={draft.selections?.workHistoryBulletIds?.length ?? 0}
        projectCount={draft.selections?.projectIds?.length ?? 0}
        coverLetterEnabled={draft.coverLetter?.enabled ?? false}
        onConfirm={handleConfirm}
        onGoBack={() => setConfirmDialogOpen(false)}
      />
    </Box>
  );
}
