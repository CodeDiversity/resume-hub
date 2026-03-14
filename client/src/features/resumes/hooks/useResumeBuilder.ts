import { useEffect, useState, useRef, useCallback } from 'react';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useGetBulletsQuery, useUpdateBulletMutation } from '@/features/bullets/bulletsApi';
import { useCreateResumeMutation, useUpdateResumeMutation } from '@/features/resumes/resumesApi';
import { getWorkHistoryList, type WorkHistoryWithBullets } from '@/services/workHistory';
import { getProjects, type Project } from '@/services/projects';
import { getSkills, type Skill } from '@/services/skills';
import { getEducation, type Education } from '@/services/education';
import { getTraining, type Training } from '@/services/training';
import { mapDraftToResumePayload } from '@/features/resumes/utils/sectionMapping';
import type { Resume, CreateResumeDto, UpdateResumeDto } from '@/services/resumes';
import type { ResumeBuilderDraft, ResumeBuilderStageId } from '@/features/resumes/components/build-resume/types';

interface UseResumeBuilderProps {
  resume?: Resume;
  draft: ResumeBuilderDraft;
  actions: {
    setWorkHistoryBulletIds: (ids: string[]) => void;
    setStep: (step: ResumeBuilderStageId) => void;
    nextStep: () => void;
    previousStep: () => void;
    removeBulletOverride: (bulletId: string) => void;
  };
  onSaved?: (resume: Resume) => void;
}

export const useResumeBuilder = ({ resume, draft, actions, onSaved }: UseResumeBuilderProps) => {
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [training, setTraining] = useState<Training[]>([]);
  const [completedSteps, setCompletedSteps] = useState<Set<ResumeBuilderStageId>>(new Set());

  const { data: bullets = [] } = useGetBulletsQuery();
  const { data: jobs = [] } = useGetJobsQuery();
  const [createResume] = useCreateResumeMutation();
  const [updateResume] = useUpdateResumeMutation();
  const [updateBullet] = useUpdateBulletMutation();

  const hasInitializedWorkHistoryDefaults = useRef(false);

  const refreshWorkHistory = useCallback(async () => {
    try {
      const wh = await getWorkHistoryList();
      setWorkHistory(wh as WorkHistoryWithBullets[]);
    } catch (error) {
      console.error('Failed to refresh work history:', error);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadContent = async () => {
      const [wh, proj, sk, edu, tr] = await Promise.allSettled([
        getWorkHistoryList(),
        getProjects(),
        getSkills(),
        getEducation(),
        getTraining(),
      ]);

      if (!mounted) return;

      if (wh.status === 'fulfilled') setWorkHistory(wh.value as WorkHistoryWithBullets[]);
      if (proj.status === 'fulfilled') setProjects(proj.value);
      if (sk.status === 'fulfilled') setSkills(sk.value);
      if (edu.status === 'fulfilled') setEducation(edu.value);
      if (tr.status === 'fulfilled') setTraining(tr.value);
    };

    void loadContent();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (resume?.id || hasInitializedWorkHistoryDefaults.current || workHistory.length === 0) {
      return;
    }

    const linkedBulletIds = Array.from(
      new Set(workHistory.flatMap((item) => (item.bullets ?? []).map((bullet) => bullet.id)))
    );
    if (linkedBulletIds.length === 0) return;

    actions.setWorkHistoryBulletIds(linkedBulletIds);
    hasInitializedWorkHistoryDefaults.current = true;
  }, [actions, resume?.id, workHistory]);

  const saveDraft = async () => {
    if (resume?.id) {
      const payload = mapDraftToResumePayload(draft, 'update') as UpdateResumeDto;
      const updated = await updateResume({ id: resume.id, data: payload }).unwrap();
      onSaved?.(updated);
      return updated;
    }

    const payload = mapDraftToResumePayload(draft, 'create');
    const created = await createResume(payload as CreateResumeDto).unwrap();
    onSaved?.(created);
    return created;
  };

  /**
   * Orchestrates a global bullet save.
   * Persists the rewritten text to the backend and clears the local draft override.
   */
  const saveBullet = async (bulletId: string, rewrittenText: string) => {
    // Find the current bullet to get its updatedAt timestamp for concurrency control
    const currentBullet = workHistory
      .flatMap(wh => wh.bullets || [])
      .find(b => b.id === bulletId);

    try {
      await updateBullet({
        id: bulletId,
        data: {
          text: rewrittenText,
          isAiOptimized: true,
          lastUpdatedAt: currentBullet?.updatedAt,
        },
      }).unwrap();

      // Upon success, refresh work history to get latest bullet text
      await refreshWorkHistory();

      // Clear the local override so the UI reflects the new canonical state
      actions.removeBulletOverride(bulletId);
    } catch (error) {
      console.error('Failed to save bullet globally:', error);
      throw error;
    }
  };

  const handleNext = (currentStepId: ResumeBuilderStageId) => {
    setCompletedSteps((prev) => new Set(prev).add(currentStepId));
    actions.nextStep();
  };

  return {
    workHistory,
    setWorkHistory,
    projects,
    setProjects,
    skills,
    setSkills,
    education,
    training,
    completedSteps,
    bullets,
    jobs,
    saveDraft,
    saveBullet,
    handleNext,
  };
};
