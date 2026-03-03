import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';

import { useGetBulletsQuery } from '../../../bullets/bulletsApi';
import { useGetJobsQuery } from '../../../jobs/jobsApi';
import { useCreateResumeMutation, useUpdateResumeMutation } from '../../../resumes/resumesApi';
import type { Resume } from '../../../../services/resumes';
import { getWorkHistoryList, type WorkHistoryWithBullets } from '../../../../services/workHistory';
import { useResumeBuilderDraft } from '../../hooks/useResumeBuilderDraft';
import { mapDraftToResumePayload } from '../../utils/sectionMapping';
import type { ResumeBuilderDraft, ResumeBuilderStageId, ResumeSectionNode } from './types';
import WorkflowProgressRail from './WorkflowProgressRail';
import StepFooterActions from './StepFooterActions';
import SelectContentStep from './steps/SelectContentStep';

const STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: 'select-content', label: 'Select Content' },
  { id: 'organize-sections', label: 'Organize Sections' },
  { id: 'review-export', label: 'Review & Export' },
];

const DEFAULT_SECTIONS: ResumeSectionNode[] = [
  { title: 'Experience', bulletIds: [], visible: true, order: 0, type: 'experience' },
  { title: 'Projects', bulletIds: [], visible: true, order: 1, type: 'projects' },
  { title: 'Skills', bulletIds: [], visible: true, order: 2, type: 'skills' },
  { title: 'Education', bulletIds: [], visible: true, order: 3, type: 'education' },
  { title: 'Training', bulletIds: [], visible: true, order: 4, type: 'training' },
  { title: 'Work History', bulletIds: [], visible: true, order: 5, type: 'work-history' },
];

interface BuildResumeWorkflowProps {
  resume?: Resume;
  initialJobId?: string;
  onSaved?: (resume: Resume) => void;
}

const toInitialSections = (resume?: Resume): ResumeSectionNode[] => {
  if (!resume?.sections?.length) {
    return DEFAULT_SECTIONS;
  }
  return resume.sections.map((section, index) => ({
    title: section.title,
    bulletIds: [...section.bulletIds],
    visible: section.visible !== false,
    type: section.type,
    order: index,
  }));
};

const toInitialDraft = (resume?: Resume, initialJobId?: string): ResumeBuilderDraft => ({
  currentStep: 'select-content',
  metadata: {
    name: resume?.name ?? '',
    jobId: resume?.jobId ?? initialJobId,
  },
  selections: {
    bulletIds: [...(resume?.selectedBullets ?? [])],
    workHistoryBulletIds: [],
  },
  sections: toInitialSections(resume),
});

export default function BuildResumeWorkflow({ resume, initialJobId, onSaved }: BuildResumeWorkflowProps) {
  const initialDraft = useMemo(() => toInitialDraft(resume, initialJobId), [resume, initialJobId]);
  const { draft, actions } = useResumeBuilderDraft(initialDraft);
  const [completedSteps, setCompletedSteps] = useState<Set<ResumeBuilderStageId>>(new Set());
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);
  const hasInitializedWorkHistoryDefaults = useRef(false);

  const { data: bullets = [], isLoading: bulletsLoading } = useGetBulletsQuery();
  const { data: jobs = [] } = useGetJobsQuery();
  const [createResume] = useCreateResumeMutation();
  const [updateResume] = useUpdateResumeMutation();

  useEffect(() => {
    let mounted = true;
    const loadWorkHistory = async () => {
      try {
        const entries = await getWorkHistoryList();
        if (mounted && entries.length > 0) {
          setWorkHistory(entries as WorkHistoryWithBullets[]);
        }
      } catch {
        if (mounted) {
          setWorkHistory([]);
        }
      }
    };

    void loadWorkHistory();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (resume?.id || hasInitializedWorkHistoryDefaults.current || workHistory.length === 0) {
      return;
    }

    const linkedBulletIds = Array.from(
      new Set(workHistory.flatMap((item) => (item.bullets ?? []).map((bullet) => bullet.id))),
    );
    if (linkedBulletIds.length === 0) {
      return;
    }

    actions.setWorkHistoryBulletIds(linkedBulletIds);
    hasInitializedWorkHistoryDefaults.current = true;
  }, [actions, resume?.id, workHistory]);

  const currentIndex = STAGES.findIndex((stage) => stage.id === draft.currentStep);
  const selectedBulletCount = useMemo(() => {
    const ids = new Set([
      ...draft.selections.bulletIds,
      ...draft.selections.workHistoryBulletIds,
    ]);
    return ids.size;
  }, [draft.selections.bulletIds, draft.selections.workHistoryBulletIds]);

  const selectedJobCount = useMemo(() => {
    if (!draft.selections.workHistoryBulletIds.length || !workHistory.length) {
      return 0;
    }
    return workHistory.filter((item) =>
      (item.bullets ?? []).some((bullet) => draft.selections.workHistoryBulletIds.includes(bullet.id)),
    ).length;
  }, [draft.selections.workHistoryBulletIds, workHistory]);

  const goToStep = (stepId: ResumeBuilderStageId) => {
    if (stepId === draft.currentStep || completedSteps.has(stepId)) {
      actions.setStep(stepId);
    }
  };

  const handleNext = () => {
    if (currentIndex >= STAGES.length - 1) {
      return;
    }
    const currentStage = STAGES[currentIndex];
    if (currentStage) {
      setCompletedSteps((previous) => new Set(previous).add(currentStage.id));
    }
    actions.nextStep();
  };

  const handleBack = () => {
    actions.previousStep();
  };

  const saveDraft = async () => {
    const mode = resume?.id ? 'update' : 'create';
    const payload = mapDraftToResumePayload(draft, mode);
    if (mode === 'update' && resume?.id) {
      const updated = await updateResume({ id: resume.id, data: payload }).unwrap();
      onSaved?.(updated);
      return;
    }

    const created = await createResume(payload).unwrap();
    onSaved?.(created);
  };

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4, lg: 3 }}>
          <WorkflowProgressRail
            stages={STAGES}
            currentStep={draft.currentStep}
            completedSteps={completedSteps}
            selectedBulletCount={selectedBulletCount}
            selectedJobCount={selectedJobCount}
            onSelectStep={goToStep}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 8, lg: 9 }}>
          <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
            {draft.currentStep === 'select-content' && (
              <SelectContentStep
                bullets={bullets}
                bulletsLoading={bulletsLoading}
                selectedBulletIds={draft.selections.bulletIds}
                selectedWorkHistoryBulletIds={draft.selections.workHistoryBulletIds}
                selectedJobId={draft.metadata.jobId}
                jobs={jobs}
                onSelectedBulletIdsChange={actions.setSelectedBulletIds}
                onSelectedWorkHistoryBulletIdsChange={actions.setWorkHistoryBulletIds}
                onJobChange={(jobId) => actions.updateMetadata({ jobId })}
                selectedBulletCount={selectedBulletCount}
                selectedJobCount={selectedJobCount}
              />
            )}

            {draft.currentStep === 'organize-sections' && (
              <Box>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
                  Organize Sections
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Section organization controls are scaffolded and will be expanded in the next plan.
                </Typography>
              </Box>
            )}

            {draft.currentStep === 'review-export' && (
              <Box>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
                  Review & Export
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Review/export actions are scaffolded and will be expanded in the next plan.
                </Typography>
                <Box>
                  <button type="button" onClick={() => void saveDraft()}>
                    Save Draft
                  </button>
                </Box>
              </Box>
            )}
          </Paper>

          <StepFooterActions
            disableBack={currentIndex <= 0}
            disableNext={currentIndex >= STAGES.length - 1}
            onBack={handleBack}
            onNext={handleNext}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
