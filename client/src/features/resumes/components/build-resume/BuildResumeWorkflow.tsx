import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import { pdf } from "@react-pdf/renderer";

import {
  useCreateBulletMutation,
  useGetBulletsQuery,
  useLinkBulletToWorkHistoryMutation,
} from "@/features/bullets/bulletsApi";
import { useGetJobsQuery } from "@/features/jobs/jobsApi";
import {
  useCreateResumeMutation,
  useUpdateResumeMutation,
} from "@/features/resumes/resumesApi";
import { useCreateSkillMutation } from "@/features/skills/skillsApi";
import type { Resume, CreateResumeDto } from "@/services/resumes";
import {
  getWorkHistoryList,
  type WorkHistoryWithBullets,
} from "@/services/workHistory";
import { getProjects, type Project } from "@/services/projects";
import {
  getSkills,
  type CreateSkillDto,
  type Skill,
  type UpdateSkillDto,
} from "@/services/skills";
import { getEducation, type Education } from "@/services/education";
import { getTraining, type Training } from "@/services/training";
import { useResumeBuilderDraft } from "@/features/resumes/hooks/useResumeBuilderDraft";
import {
  mapDraftSectionsToResumeSections,
  mapDraftToResumePayload,
} from "@/features/resumes/utils/sectionMapping";
import type {
  ResumeBuilderDraft,
  ResumeBuilderStageId,
  ResumeSectionNode,
} from "@/features/resumes/components/build-resume/types";
import WorkflowProgressRail from "@/features/resumes/components/build-resume/WorkflowProgressRail";
import StepFooterActions from "@/features/resumes/components/build-resume/StepFooterActions";
import SelectContentStep from "@/features/resumes/components/build-resume/steps/SelectContentStep";
import OrganizeSectionsStep from "@/features/resumes/components/build-resume/steps/OrganizeSectionsStep";
import ReviewExportStep from "@/features/resumes/components/build-resume/steps/ReviewExportStep";
import ResumePreview from "@/features/resumes/components/ResumePreview";
import ResumePDF from "@/features/resumes/components/ResumePDF";
import BulletForm from "@/features/bullets/components/BulletForm";
import SkillEditModal from "@/features/skills/SkillEditModal";
import { TailoringPanel } from "@/features/resumes/components/build-resume/TailoringPanel";
import type { CreateBulletDto, UpdateBulletDto } from "@/services/bullets";
import { useAppDispatch } from "@/app/hooks";
import { showSnackbar } from "@/features/ui/uiSlice";

const STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: "select-content", label: "Select Content" },
  { id: "organize-sections", label: "Organize Sections" },
  { id: "review-export", label: "Review & Export" },
];

const DEFAULT_SECTIONS: ResumeSectionNode[] = [
  {
    title: "Experience",
    bulletIds: [],
    visible: true,
    order: 0,
    type: "experience",
  },
  {
    title: "Projects",
    bulletIds: [],
    visible: true,
    order: 1,
    type: "projects",
  },
  { title: "Skills", bulletIds: [], visible: true, order: 2, type: "skills" },
  {
    title: "Education",
    bulletIds: [],
    visible: true,
    order: 3,
    type: "education",
  },
  {
    title: "Training",
    bulletIds: [],
    visible: true,
    order: 4,
    type: "training",
  },
  {
    title: "Work History",
    bulletIds: [],
    visible: true,
    order: 5,
    type: "work-history",
  },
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

const isWorkHistorySection = (section: ResumeSectionNode) =>
  section.type === "work-history" || section.title === "Work History";

const toInitialWorkHistoryBulletIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const workHistorySection = resume.sections.find(
    (section) =>
      section.type === "work-history" || section.title === "Work History",
  );
  return workHistorySection ? [...workHistorySection.bulletIds] : [];
};

const toInitialSkillIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const skillsSection = resume.sections.find(
    (section) => section.type === "skills" || section.title === "Skills",
  );
  return skillsSection ? [...skillsSection.bulletIds] : [];
};

const toInitialProjectIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const projectsSection = resume.sections.find(
    (section) => section.type === "projects" || section.title === "Projects",
  );
  return projectsSection ? [...projectsSection.bulletIds] : [];
};

const mergeWorkHistoryBulletsIntoSections = (
  sections: ResumeSectionNode[],
  workHistoryBulletIds: string[],
): ResumeSectionNode[] =>
  sections.map((section) => {
    if (!isWorkHistorySection(section)) {
      return section;
    }
    if (section.visible === false) {
      if (section.bulletIds.length === 0) {
        return section;
      }
      return { ...section, bulletIds: [] };
    }
    const nextIds = [...workHistoryBulletIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });

const mergeSkillsIntoSections = (
  sections: ResumeSectionNode[],
  skillIds: string[],
): ResumeSectionNode[] =>
  sections.map((section) => {
    if (section.type !== "skills") {
      return section;
    }
    const nextIds = [...skillIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });

const mergeProjectsIntoSections = (
  sections: ResumeSectionNode[],
  projectIds: string[],
): ResumeSectionNode[] =>
  sections.map((section) => {
    if (section.type !== "projects") {
      return section;
    }
    const nextIds = [...projectIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });

const toInitialDraft = (
  resume?: Resume,
  initialJobId?: string,
): ResumeBuilderDraft => ({
  currentStep: "select-content",
  metadata: {
    name: resume?.name ?? "",
    jobId: resume?.jobId ?? initialJobId,
  },
  selections: {
    bulletIds: [...(resume?.selectedBullets ?? [])],
    workHistoryBulletIds: toInitialWorkHistoryBulletIds(resume),
    skillIds: toInitialSkillIds(resume),
    projectIds: toInitialProjectIds(resume),
  },
  sections: toInitialSections(resume),
});

export default function BuildResumeWorkflow({
  resume,
  initialJobId,
  onSaved,
}: BuildResumeWorkflowProps) {
  const searchParamsString =
    typeof window !== "undefined" ? window.location.search : "";
  const initialUrlParams = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    const autoAddId = params.get("autoAdd");
    const type = params.get("type");
    const autoCreate = params.get("autoCreate");
    const keyword = params.get("keyword");
    const shouldOpenTailoring = Boolean(
      (autoAddId && type) || (autoCreate && keyword),
    );

    return {
      autoAddId,
      type,
      autoCreate,
      keyword,
      shouldOpenTailoring,
    };
  }, [searchParamsString]);
  const initialDraft = useMemo(
    () => toInitialDraft(resume, initialJobId),
    [resume, initialJobId],
  );
  const { draft, actions } = useResumeBuilderDraft(initialDraft);
  const dispatch = useAppDispatch();
  const [completedSteps, setCompletedSteps] = useState<
    Set<ResumeBuilderStageId>
  >(new Set());
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [training, setTraining] = useState<Training[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tailoringPanelOpen, setTailoringPanelOpen] = useState(
    () => initialUrlParams.shouldOpenTailoring,
  );
  const [isCreateBulletDialogOpen, setIsCreateBulletDialogOpen] = useState(
    () =>
      initialUrlParams.autoCreate === "bullet" &&
      Boolean(initialUrlParams.keyword),
  );
  const [bulletFormInitialTags, setBulletFormInitialTags] = useState<string[]>(
    () =>
      initialUrlParams.autoCreate === "bullet" && initialUrlParams.keyword
        ? [initialUrlParams.keyword]
        : [],
  );
  const [isCreateSkillDialogOpen, setIsCreateSkillDialogOpen] = useState(
    () =>
      initialUrlParams.autoCreate === "skill" &&
      Boolean(initialUrlParams.keyword),
  );
  const [skillFormInitialName, setSkillFormInitialName] = useState<
    string | undefined
  >(() =>
    initialUrlParams.autoCreate === "skill"
      ? (initialUrlParams.keyword ?? undefined)
      : undefined,
  );
  const [isCreateBulletDialogDirty, setIsCreateBulletDialogDirty] =
    useState(false);
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false);
  const isCreateBulletDialogForceClosingRef = useRef(false);
  const [newlyCreatedBulletId, setNewlyCreatedBulletId] = useState<
    string | null
  >(null);
  const [primaryAssociatedWorkHistoryId, setPrimaryAssociatedWorkHistoryId] =
    useState<string | null>(null);
  const [createBulletInlineFeedback, setCreateBulletInlineFeedback] = useState<{
    severity: "success" | "error" | "warning" | "info";
    message: string;
  } | null>(null);
  const hasInitializedWorkHistoryDefaults = useRef(false);
  const hasHandledUrlParams = useRef(
    Boolean(initialUrlParams.autoCreate && initialUrlParams.keyword),
  );

  const { data: bullets = [] } = useGetBulletsQuery();
  const { data: jobs = [] } = useGetJobsQuery();
  const [createBullet] = useCreateBulletMutation();
  const [linkBulletToWorkHistory] = useLinkBulletToWorkHistoryMutation();
  const [createSkill] = useCreateSkillMutation();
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
    let mounted = true;
    const loadSupplementalContent = async () => {
      const [projectsResult, skillsResult, educationResult, trainingResult] =
        await Promise.allSettled([
          getProjects(),
          getSkills(),
          getEducation(),
          getTraining(),
        ]);

      if (!mounted) {
        return;
      }

      setProjects(
        projectsResult.status === "fulfilled" ? projectsResult.value : [],
      );
      setSkills(skillsResult.status === "fulfilled" ? skillsResult.value : []);
      setEducation(
        educationResult.status === "fulfilled" ? educationResult.value : [],
      );
      setTraining(
        trainingResult.status === "fulfilled" ? trainingResult.value : [],
      );
    };

    void loadSupplementalContent();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (
      resume?.id ||
      hasInitializedWorkHistoryDefaults.current ||
      workHistory.length === 0
    ) {
      return;
    }

    const linkedBulletIds = Array.from(
      new Set(
        workHistory.flatMap((item) =>
          (item.bullets ?? []).map((bullet) => bullet.id),
        ),
      ),
    );
    if (linkedBulletIds.length === 0) {
      return;
    }

    actions.setWorkHistoryBulletIds(linkedBulletIds);
    hasInitializedWorkHistoryDefaults.current = true;
  }, [actions, resume?.id, workHistory]);

  useEffect(() => {
    let nextSections = mergeWorkHistoryBulletsIntoSections(
      draft.sections,
      draft.selections.workHistoryBulletIds,
    );
    nextSections = mergeSkillsIntoSections(
      nextSections,
      draft.selections.skillIds,
    );
    nextSections = mergeProjectsIntoSections(
      nextSections,
      draft.selections.projectIds,
    );

    const hasChanged = nextSections.some(
      (section, index) => section !== draft.sections[index],
    );
    if (hasChanged) {
      actions.setSections(nextSections);
    }
  }, [
    actions,
    draft.sections,
    draft.selections.workHistoryBulletIds,
    draft.selections.skillIds,
    draft.selections.projectIds,
  ]);

  const currentIndex = STAGES.findIndex(
    (stage) => stage.id === draft.currentStep,
  );
  const currentStageLabel = STAGES[currentIndex]?.label ?? STAGES[0].label;
  const selectedBulletCount = useMemo(
    () =>
      new Set([
        ...draft.selections.bulletIds,
        ...draft.selections.workHistoryBulletIds,
      ]).size,
    [draft.selections.bulletIds, draft.selections.workHistoryBulletIds],
  );

  const selectedJobCount = useMemo(() => {
    if (!draft.selections.workHistoryBulletIds.length || !workHistory.length) {
      return 0;
    }
    return workHistory.filter((item) =>
      (item.bullets ?? []).some((bullet) =>
        draft.selections.workHistoryBulletIds.includes(bullet.id),
      ),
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

  const handleOpenCreateBulletDialog = (initialTags: string[] = []) => {
    isCreateBulletDialogForceClosingRef.current = false;
    setCreateBulletInlineFeedback(null);
    setBulletFormInitialTags(initialTags);
    setIsCreateBulletDialogDirty(false);
    setIsDiscardConfirmOpen(false);
    setIsCreateBulletDialogOpen(true);
  };

  const closeCreateBulletDialog = () => {
    isCreateBulletDialogForceClosingRef.current = true;
    setIsDiscardConfirmOpen(false);
    setIsCreateBulletDialogDirty(false);
    setIsCreateBulletDialogOpen(false);
  };

  const handleCloseCreateBulletDialog = () => {
    if (isCreateBulletDialogForceClosingRef.current) {
      closeCreateBulletDialog();
      return;
    }
    if (isCreateBulletDialogDirty) {
      setIsDiscardConfirmOpen(true);
      return;
    }
    closeCreateBulletDialog();
  };

  const handleCancelDiscard = () => {
    setIsDiscardConfirmOpen(false);
  };

  const handleConfirmDiscard = () => {
    closeCreateBulletDialog();
  };

  const handleOpenCreateSkillDialog = (initialName?: string) => {
    setSkillFormInitialName(initialName);
    setIsCreateSkillDialogOpen(true);
  };

  useEffect(() => {
    if (hasHandledUrlParams.current) return;

    const { autoAddId, type, autoCreate, keyword } = initialUrlParams;

    if (autoAddId && type) {
      if (type === "bullet") {
        if (!draft.selections.workHistoryBulletIds.includes(autoAddId)) {
          actions.setWorkHistoryBulletIds([
            ...draft.selections.workHistoryBulletIds,
            autoAddId,
          ]);
        }
      } else if (type === "skill") {
        if (!draft.selections.skillIds.includes(autoAddId)) {
          actions.setSelectedSkillIds([
            ...draft.selections.skillIds,
            autoAddId,
          ]);
        }
      }
      hasHandledUrlParams.current = true;
    } else if (autoCreate && keyword) {
      hasHandledUrlParams.current = true;
    }
  }, [
    actions,
    draft.selections.skillIds,
    draft.selections.workHistoryBulletIds,
    initialUrlParams,
  ]);

  const handleCreateSkillSave = async (
    data: CreateSkillDto | UpdateSkillDto,
  ) => {
    try {
      const createdSkill = await createSkill(data as CreateSkillDto).unwrap();
      setSkills((prev) => [...prev, createdSkill]);
      actions.setSelectedSkillIds(
        Array.from(new Set([...draft.selections.skillIds, createdSkill.id])),
      );
      dispatch(
        showSnackbar({
          message: "Skill created and added to resume.",
          severity: "success",
        }),
      );
    } catch {
      dispatch(
        showSnackbar({
          message: "Could not create skill.",
          severity: "error",
        }),
      );
    }
  };

  const handleCreateBulletSubmit = async (
    data: CreateBulletDto | UpdateBulletDto,
    workHistoryIds: string[],
  ) => {
    const handleLinkMutation = (workHistoryId: string, bulletId: string) => {
      const mutationResult = linkBulletToWorkHistory({
        workHistoryId,
        bulletId,
      });
      if (
        typeof mutationResult === "object" &&
        mutationResult !== null &&
        "unwrap" in mutationResult &&
        typeof mutationResult.unwrap === "function"
      ) {
        return mutationResult.unwrap();
      }
      return mutationResult;
    };

    try {
      setCreateBulletInlineFeedback(null);
      const createdBullet = await createBullet(
        data as CreateBulletDto,
      ).unwrap();
      const primaryWorkHistoryId = workHistoryIds[0] ?? null;
      setNewlyCreatedBulletId(createdBullet.id);
      setPrimaryAssociatedWorkHistoryId(primaryWorkHistoryId);
      actions.setWorkHistoryBulletIds(
        Array.from(
          new Set([...draft.selections.workHistoryBulletIds, createdBullet.id]),
        ),
      );

      if (workHistoryIds.length > 0) {
        const linkResults = await Promise.allSettled(
          workHistoryIds.map((workHistoryId) =>
            handleLinkMutation(workHistoryId, createdBullet.id),
          ),
        );
        const successfulLinkedIds = linkResults
          .map((result, index) =>
            result.status === "fulfilled" ? workHistoryIds[index] : null,
          )
          .filter((workHistoryId): workHistoryId is string =>
            Boolean(workHistoryId),
          );
        if (successfulLinkedIds.length > 0) {
          setWorkHistory((previous) =>
            previous.map((entry) => {
              if (!successfulLinkedIds.includes(entry.id)) {
                return entry;
              }
              const existingBullets = entry.bullets ?? [];
              if (
                existingBullets.some((bullet) => bullet.id === createdBullet.id)
              ) {
                return entry;
              }
              return {
                ...entry,
                bullets: [...existingBullets, createdBullet],
              };
            }),
          );
        }
        const failedLinkCount = linkResults.filter(
          (result) => result.status === "rejected",
        ).length;

        if (failedLinkCount > 0) {
          setCreateBulletInlineFeedback({
            severity: "warning",
            message: `Bullet created, but ${failedLinkCount} work history link failed. You can retry linking from Work History.`,
          });
          dispatch(
            showSnackbar({
              message: `Bullet created with partial links. ${failedLinkCount} link failed and can be retried from Work History.`,
              severity: "warning",
            }),
          );
          closeCreateBulletDialog();
          return;
        }
      }

      dispatch(
        showSnackbar({
          message:
            workHistoryIds.length > 1
              ? `Bullet created and linked to ${workHistoryIds.length} work history entries. Focused on the first linked job (+${workHistoryIds.length - 1} additional link).`
              : "Bullet created successfully.",
          severity: "success",
        }),
      );
      closeCreateBulletDialog();
    } catch {
      const message =
        "Could not create bullet. Please review your content and try again.";
      setCreateBulletInlineFeedback({ severity: "error", message });
      dispatch(
        showSnackbar({
          message,
          severity: "error",
        }),
      );
      throw new Error(message);
    }
  };

  const saveDraft = async () => {
    if (resume?.id) {
      const payload = mapDraftToResumePayload(draft, "update");
      const updated = await updateResume({
        id: resume.id,
        data: payload,
      }).unwrap();
      onSaved?.(updated);
      return;
    }

    const payload = mapDraftToResumePayload(draft, "create");
    const created = await createResume(payload as CreateResumeDto).unwrap();
    onSaved?.(created);
  };

  const sortedSections = useMemo(
    () => mapDraftSectionsToResumeSections(draft.sections),
    [draft.sections],
  );
  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === draft.metadata.jobId),
    [jobs, draft.metadata.jobId],
  );

  const exportResume = async () => {
    const doc = (
      <ResumePDF
        name={draft.metadata.name || resume?.name || "Resume"}
        job={selectedJob}
        bullets={bullets}
        sections={sortedSections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
      />
    );
    const blob = await pdf(doc).toBlob();
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const fileNameBase =
      (draft.metadata.name || resume?.name || "resume")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "resume";
    link.href = url;
    link.download = `${fileNameBase}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Box
      sx={(theme) => ({
        color:
          theme.palette.semantic?.text?.strong ?? theme.palette.text.primary,
      })}
    >
      <Paper
        variant="outlined"
        sx={(theme) => ({
          p: { xs: 1.5, sm: 2 },
          mb: 2,
          backgroundColor:
            theme.palette.semantic?.surface?.raised ??
            theme.palette.background.paper,
        })}
      >
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            Move through each step to select evidence, organize sections, and
            export a polished resume.
          </Typography>
          {draft.metadata.jobId && (
            <Box sx={{ mt: 1 }}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<BoltIcon />}
                onClick={() => setTailoringPanelOpen(true)}
              >
                Tailoring Insights
              </Button>
            </Box>
          )}
          <Alert severity="info">
            Step {Math.max(currentIndex + 1, 1)} of {STAGES.length}:{" "}
            {currentStageLabel}
          </Alert>
        </Stack>
      </Paper>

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
          <Paper
            variant="outlined"
            sx={(theme) => ({
              p: 2,
              mb: 2,
              backgroundColor:
                theme.palette.semantic?.surface?.sunken ??
                theme.palette.background.default,
              borderColor:
                theme.palette.semantic?.action?.selected ??
                theme.palette.divider,
            })}
          >
            {createBulletInlineFeedback && (
              <Alert
                severity={createBulletInlineFeedback.severity}
                sx={{ mb: 2 }}
              >
                {createBulletInlineFeedback.message}
              </Alert>
            )}
            {draft.currentStep === "select-content" && (
              <SelectContentStep
                selectedWorkHistoryBulletIds={
                  draft.selections.workHistoryBulletIds
                }
                selectedSkillIds={draft.selections.skillIds}
                selectedProjectIds={draft.selections.projectIds}
                highlightedBulletId={newlyCreatedBulletId}
                expandedWorkHistoryId={primaryAssociatedWorkHistoryId}
                selectedJobId={draft.metadata.jobId}
                jobs={jobs}
                skills={skills}
                projects={projects}
                onSelectedWorkHistoryBulletIdsChange={
                  actions.setWorkHistoryBulletIds
                }
                onSelectedSkillIdsChange={actions.setSelectedSkillIds}
                onSelectedProjectIdsChange={actions.setSelectedProjectIds}
                onJobChange={(jobId) => actions.updateMetadata({ jobId })}
                onOpenCreateBullet={handleOpenCreateBulletDialog}
                selectedBulletCount={selectedBulletCount}
              />
            )}

            {draft.currentStep === "organize-sections" && (
              <OrganizeSectionsStep
                sections={draft.sections}
                selectedWorkHistoryBulletIds={
                  draft.selections.workHistoryBulletIds
                }
                onSectionsChange={actions.setSections}
                onSelectedWorkHistoryBulletIdsChange={
                  actions.setWorkHistoryBulletIds
                }
              />
            )}

            {draft.currentStep === "review-export" && (
              <ReviewExportStep
                selectedBulletCount={selectedBulletCount}
                selectedJobCount={selectedJobCount}
                selectedSkillCount={draft.selections.skillIds.length}
                selectedProjectCount={draft.selections.projectIds.length}
                visibleSectionCount={
                  draft.sections.filter((section) => section.visible !== false)
                    .length
                }
                onPreview={() => setPreviewOpen(true)}
                onSave={saveDraft}
                onExport={exportResume}
              />
            )}
          </Paper>

          <StepFooterActions
            disableBack={isCreateBulletDialogOpen || currentIndex <= 0}
            disableNext={
              isCreateBulletDialogOpen || currentIndex >= STAGES.length - 1
            }
            modalNavigationLocked={isCreateBulletDialogOpen}
            onBack={handleBack}
            onNext={handleNext}
          />
        </Grid>
      </Grid>

      <ResumePreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        name={draft.metadata.name || resume?.name || "Resume"}
        job={selectedJob}
        bullets={bullets}
        sections={sortedSections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
      />
      <BulletForm
        open={isCreateBulletDialogOpen}
        onClose={handleCloseCreateBulletDialog}
        onDirtyChange={setIsCreateBulletDialogDirty}
        onSubmit={handleCreateBulletSubmit}
        initialTags={bulletFormInitialTags}
      />
      <SkillEditModal
        isOpen={isCreateSkillDialogOpen}
        onClose={() => setIsCreateSkillDialogOpen(false)}
        onSave={handleCreateSkillSave}
        skill={
          skillFormInitialName ? { name: skillFormInitialName } : undefined
        }
      />
      {selectedJob && (
        <TailoringPanel
          open={tailoringPanelOpen}
          onClose={() => setTailoringPanelOpen(false)}
          job={selectedJob}
          draft={draft}
          actions={actions}
          profile={{
            bullets,
            skills,
            projects,
            workHistory,
          }}
          onOpenCreateBullet={handleOpenCreateBulletDialog}
          onOpenCreateSkill={handleOpenCreateSkillDialog}
        />
      )}
      <Dialog
        open={isDiscardConfirmOpen}
        onClose={handleCancelDiscard}
        aria-labelledby="discard-bullet-edits-title"
      >
        <DialogTitle id="discard-bullet-edits-title">
          Discard bullet edits?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            You have unsaved bullet edits. Discard changes to close the dialog.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDiscard}>Keep editing</Button>
          <Button color="error" onClick={handleConfirmDiscard}>
            Discard changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
