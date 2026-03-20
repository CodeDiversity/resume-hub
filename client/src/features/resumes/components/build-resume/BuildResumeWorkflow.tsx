import { useEffect, useMemo, useRef, useState, useCallback } from "react";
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
import { getProfile } from "@/services/profile";
import { pdf, Document } from "@react-pdf/renderer";

import {
  useCreateBulletMutation,
  useLinkBulletToWorkHistoryMutation,
} from "@/features/bullets/bulletsApi";
import { useCreateSkillMutation } from "@/features/skills/skillsApi";
import type { Resume, ResumeSection } from "@/services/resumes";
import {
  useResumeBuilderDraft,
} from "@/features/resumes/hooks/useResumeBuilderDraft";
import {
  analyzeJobMatch,
} from "@/features/resumes/utils/clientMatcher";
import {
  mapDraftSectionsToResumeSections,
} from "@/features/resumes/utils/sectionMapping";
import type {
  ResumeBuilderDraft,
  ResumeBuilderStageId,
  ResumeBuilderStyling,
  ResumeSectionNode,
  TemplateId,
  FontFamily,
} from "@/features/resumes/components/build-resume/types";
import { AiRewriteDialog } from "@/features/resumes/components/build-resume/AiRewriteDialog";

// Default styling constants - must match shared/src/resume-template-config.ts
const DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
} as const;

const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal'] as const;
const ALLOWED_FONT_FAMILIES = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora'] as const;

function isValidHexColor(color: string): boolean {
  return /^#(?:[0-9A-Fa-f]{6})$/.test(color);
}

function isValidTemplateId(templateId: string): templateId is TemplateId {
  return (ALLOWED_TEMPLATE_IDS as readonly string[]).includes(templateId);
}

function isValidFontFamily(fontFamily: string): fontFamily is FontFamily {
  return (ALLOWED_FONT_FAMILIES as readonly string[]).includes(fontFamily);
}

function normalizeTemplateConfig(config: {
  templateId?: string | null;
  themeColor?: string | null;
  fontFamily?: string | null;
}): ResumeBuilderStyling {
  const normalizedThemeColor = isValidHexColor(config.themeColor ?? '')
    ? config.themeColor as string
    : DEFAULT_TEMPLATE_CONFIG.themeColor;

  return {
    templateId: isValidTemplateId(config.templateId ?? '')
      ? config.templateId as TemplateId
      : DEFAULT_TEMPLATE_CONFIG.templateId,
    themeColor: normalizedThemeColor,
    fontFamily: isValidFontFamily(config.fontFamily ?? '')
      ? config.fontFamily as FontFamily
      : DEFAULT_TEMPLATE_CONFIG.fontFamily,
  };
}
import WorkflowProgressRail from "@/features/resumes/components/build-resume/WorkflowProgressRail";
import StepFooterActions from "@/features/resumes/components/build-resume/StepFooterActions";
import PersonalInfoStep from "@/features/resumes/components/build-resume/steps/PersonalInfoStep";
import ContactHeaderStep from "@/features/resumes/components/build-resume/steps/ContactHeaderStep";
import ExperienceStep from "@/features/resumes/components/build-resume/steps/ExperienceStep";
import ProjectsStep from "@/features/resumes/components/build-resume/steps/ProjectsStep";
import SkillsStep from "@/features/resumes/components/build-resume/steps/SkillsStep";
import EducationStep from "@/features/resumes/components/build-resume/steps/EducationStep";
import ReviewExportStep from "@/features/resumes/components/build-resume/steps/ReviewExportStep";
import ResumePdfPreviewPane from "@/features/resumes/components/build-resume/ResumePdfPreviewPane";
import ResumePDF from "@/features/resumes/components/ResumePDF";
import BulletForm from "@/features/bullets/components/BulletForm";
import SkillEditModal from "@/features/skills/SkillEditModal";
import { TailoringPanel } from "@/features/resumes/components/build-resume/TailoringPanel";
import type { CreateBulletDto, UpdateBulletDto } from "@/services/bullets";
import type { CreateSkillDto, UpdateSkillDto } from "@/services/skills";
import { useAppDispatch } from "@/app/hooks";
import { showSnackbar } from "@/features/ui/uiSlice";
import { useResumeBuilder } from "@/features/resumes/hooks/useResumeBuilder";
import { useBuilderUrlSync } from "@/features/resumes/hooks/useBuilderUrlSync";
import { useAiEnabled } from "@/features/feature-flags";

const STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: "personal-info", label: "Personal Info" },
  { id: "contact-header", label: "Contact Header" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Organize" },
  { id: "review-export", label: "Review & Export" },
];

const DEFAULT_SECTIONS: ResumeSectionNode[] = [
  {
    title: "Work History",
    bulletIds: [],
    visible: true,
    order: 0,
    type: "work-history",
  },
  { title: "Skills", bulletIds: [], visible: true, order: 1, type: "skills" },
  {
    title: "Projects",
    bulletIds: [],
    visible: true,
    order: 2,
    type: "projects",
  },
  {
    title: "Training",
    bulletIds: [],
    visible: true,
    order: 3,
    type: "training",
  },
  {
    title: "Education",
    bulletIds: [],
    visible: true,
    order: 4,
    type: "education",
  },
];

const toInitialSections = (resume?: Resume): ResumeSectionNode[] => {
  if (!resume?.sections?.length) {
    return DEFAULT_SECTIONS;
  }
  const sections = (resume.sections as ResumeSection[]).map((section: ResumeSection, index: number) => ({
    title: section.title,
    bulletIds: [...section.bulletIds],
    visible: section.visible !== false,
    type: section.type,
    order: index,
  }));

  // Deduplicate work history sections
  const workHistoryIndices: number[] = [];
  sections.forEach((section, index) => {
    if (section.type === 'work-history' || section.title === 'Work History') {
      workHistoryIndices.push(index);
    }
  });

  if (workHistoryIndices.length > 1) {
    const firstWorkHistoryIndex = workHistoryIndices[0];
    return sections.filter((_, index) => !workHistoryIndices.includes(index) || index === firstWorkHistoryIndex);
  }
  return sections;
};

const isWorkHistorySection = (section: ResumeSectionNode) =>
  section.type === "work-history" || section.title === "Work History";

const toInitialWorkHistoryBulletIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const workHistorySection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) =>
      section.type === "work-history" || section.title === "Work History",
  );
  return workHistorySection ? [...workHistorySection.bulletIds] : [];
};

const toInitialSkillIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const skillsSection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) => section.type === "skills" || section.title === "Skills",
  );
  return skillsSection ? [...skillsSection.bulletIds] : [];
};

const toInitialProjectIds = (resume?: Resume): string[] => {
  if (!resume?.sections?.length) {
    return [];
  }
  const projectsSection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) => section.type === "projects" || section.title === "Projects",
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
): ResumeBuilderDraft => {
  const normalizedStyling = normalizeTemplateConfig({
    templateId: resume?.templateId,
    themeColor: resume?.themeColor,
    fontFamily: resume?.fontFamily,
  });

  return {
    currentStep: "personal-info",
    metadata: {
      name: resume?.name ?? "",
      jobId: resume?.jobId ?? initialJobId,
    },
    header: {
      headerDisplayName: resume?.headerDisplayName,
      headerTitle: resume?.headerTitle,
      headerEmail: resume?.headerEmail,
      headerPhone: resume?.headerPhone,
      headerLinkedIn: resume?.headerLinkedIn,
      headerWebsite: resume?.headerWebsite,
      headerLocation: resume?.headerLocation,
    },
    selections: {
      bulletIds: [...(resume?.selectedBullets ?? [])],
      workHistoryBulletIds: toInitialWorkHistoryBulletIds(resume),
      skillIds: toInitialSkillIds(resume),
      projectIds: toInitialProjectIds(resume),
    },
    sections: toInitialSections(resume),
    styling: normalizedStyling,
    bulletOverrides: {},
  };
};

interface BuildResumeWorkflowProps {
  resume?: Resume;
  initialJobId?: string;
  onSaved?: (resume: Resume) => void;
}

export default function BuildResumeWorkflow({
  resume,
  initialJobId,
  onSaved,
}: BuildResumeWorkflowProps) {
  // 1. Hook setup
  const aiEnabled = useAiEnabled();
  const initialDraft = useMemo(
    () => toInitialDraft(resume, initialJobId),
    [resume, initialJobId],
  );
  const { draft, actions } = useResumeBuilderDraft(initialDraft);
  const { initialUrlParams } = useBuilderUrlSync({ draft, actions });
  const {
    workHistory,
    setWorkHistory,
    projects,
    skills,
    setSkills,
    education,
    training,
    completedSteps,
    bullets,
    jobs,
    saveDraft,
    saveBullet,
    handleNext: baseHandleNext,
  } = useResumeBuilder({ resume, draft, actions, onSaved });

  const dispatch = useAppDispatch();

  // 2. Local UI state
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

  // Profile loading state for auto-population (HEADAP-01, HEADAP-02, HEADAP-03, HEADAP-04, HEADAP-06)
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const profileFetchedRef = useRef(false);

  // AI Rewrite dialog state
  const [aiRewriteDialogOpen, setAiRewriteDialogOpen] = useState(false);
  const [aiRewriteBulletId, setAiRewriteBulletId] = useState<string | null>(null);
  const [aiRewriteOriginalText, setAiRewriteOriginalText] = useState<string>('');

  // Track saved styling for dirty-state comparison (use state to avoid render-time ref access)
  const [savedStyling, setSavedStyling] = useState({
    templateId: initialDraft.styling.templateId,
    themeColor: initialDraft.styling.themeColor,
    fontFamily: initialDraft.styling.fontFamily,
  });

  // Debounce refs for auto-save
  const stylingSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionsSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [createBullet] = useCreateBulletMutation();
  const [linkBulletToWorkHistory] = useLinkBulletToWorkHistoryMutation();
  const [createSkill] = useCreateSkillMutation();

  // 3. Side effects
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

  // Profile auto-population for new resumes (HEADAP-01, HEADAP-02, HEADAP-04, HEADAP-06)
  useEffect(() => {
    if (resume === undefined && !profileFetchedRef.current) {
      profileFetchedRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsProfileLoading(true);
      getProfile()
        .then((profile) => {
          actions.updateHeader({
            headerDisplayName: profile.fullName ?? '',
            headerEmail: profile.email ?? '',
            headerPhone: profile.phone ?? '',
            headerLinkedIn: profile.linkedInUrl ?? '',
            headerWebsite: profile.portfolioUrl ?? '',
            headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
          });
        })
        .catch(() => {
          // Graceful degradation: render form with empty fields
        })
        .finally(() => setIsProfileLoading(false));
    }
  }, [resume, actions]);

  // Auto-check matching skills when job is selected
  const previousJobIdRef = useRef<string | null | undefined>(null);

  // Track if styling is dirty for leave protection
  const isStylingDirty = draft.styling ? (
    draft.styling.templateId !== savedStyling.templateId ||
    draft.styling.themeColor !== savedStyling.themeColor ||
    draft.styling.fontFamily !== savedStyling.fontFamily
  ) : false;

  // beforeunload warning for unsaved styling changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isStylingDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved styling changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isStylingDirty]);

  useEffect(() => {
    const currentJobId = draft.metadata.jobId;
    const previousJobId = previousJobIdRef.current;

    // Only trigger when jobId changes from null/undefined to a valid job
    if (currentJobId && currentJobId !== previousJobId && skills.length > 0) {
      const selectedJob = jobs.find((job) => job.id === currentJobId);
      if (selectedJob && selectedJob.keywords && selectedJob.keywords.length > 0) {
        // Get matching skills by analyzing job keywords against user's skills
        const matchAnalysis = analyzeJobMatch(
          selectedJob,
          [],
          skills,
          [],
          []
        );

        // Extract skill IDs that match job keywords (by canonicalId)
        const matchingSkillIds: string[] = [];
        const matchedCanonicals = new Set(
          matchAnalysis.matched.map((m) => m.canonicalId.toLowerCase())
        );

        for (const skill of skills) {
          // Match by skill name against matched canonicals
          if (matchedCanonicals.has(skill.name.toLowerCase())) {
            matchingSkillIds.push(skill.id);
          }
        }

        // Auto-select matching skills while preserving existing selections
        if (matchingSkillIds.length > 0) {
          const combinedIds = [...new Set([...draft.selections.skillIds, ...matchingSkillIds])];
          actions.setSelectedSkillIds(combinedIds);
        }
      }
    }

    // Update previous jobId ref
    previousJobIdRef.current = currentJobId;
  }, [draft.metadata.jobId, skills, jobs, draft.selections.skillIds, actions]);

  // Auto-save for styling changes (TPL-05): debounce 2s after font/color/template change
  useEffect(() => {
    if (!draft.styling) return;
    const isDirty =
      draft.styling.templateId !== savedStyling.templateId ||
      draft.styling.themeColor !== savedStyling.themeColor ||
      draft.styling.fontFamily !== savedStyling.fontFamily;
    if (!isDirty) return;
    if (stylingSaveTimeoutRef.current) {
      clearTimeout(stylingSaveTimeoutRef.current);
    }
    stylingSaveTimeoutRef.current = setTimeout(() => {
      saveDraft();
    }, 2000);
    return () => {
      if (stylingSaveTimeoutRef.current) {
        clearTimeout(stylingSaveTimeoutRef.current);
      }
    };
  }, [draft.styling, savedStyling, saveDraft]);

  // Auto-save for section order changes (TPL-05): debounce 2s after section reorder
  useEffect(() => {
    if (sectionsSaveTimeoutRef.current) {
      clearTimeout(sectionsSaveTimeoutRef.current);
    }
    sectionsSaveTimeoutRef.current = setTimeout(() => {
      saveDraft();
    }, 2000);
    return () => {
      if (sectionsSaveTimeoutRef.current) {
        clearTimeout(sectionsSaveTimeoutRef.current);
      }
    };
  }, [draft.sections, saveDraft]);

  // 4. Derived state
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

  const sortedSections = useMemo(
    () => mapDraftSectionsToResumeSections(draft.sections),
    [draft.sections],
  );
  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === draft.metadata.jobId),
    [jobs, draft.metadata.jobId],
  );

  // 5. Handlers
  const goToStep = (stepId: ResumeBuilderStageId) => {
    if (stepId === draft.currentStep || completedSteps.has(stepId)) {
      actions.setStep(stepId);
    }
  };

  const handleNext = () => {
    if (currentIndex >= STAGES.length - 1) return;
    baseHandleNext(draft.currentStep);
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

  // AI Rewrite handlers
  const handleOpenAiRewrite = useCallback((bulletId: string, originalText: string) => {
    setAiRewriteBulletId(bulletId);
    setAiRewriteOriginalText(originalText);
    setAiRewriteDialogOpen(true);
  }, []);

  const handleCloseAiRewrite = useCallback(() => {
    setAiRewriteDialogOpen(false);
    setAiRewriteBulletId(null);
    setAiRewriteOriginalText('');
  }, []);

  const handleAcceptAiRewrite = useCallback(async (rewrittenText: string) => {
    if (!aiRewriteBulletId) return;

    try {
      await saveBullet(aiRewriteBulletId, rewrittenText);
      // Clear the override after successful global save (Draft marker replaced by Saved globally marker)
      actions.removeBulletOverride(aiRewriteBulletId);
      dispatch(
        showSnackbar({
          message: 'AI rewrite accepted and saved globally.',
          severity: 'success',
        }),
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save rewrite globally';
      dispatch(
        showSnackbar({
          message: errorMessage,
          severity: 'error',
        }),
      );
      // Re-throw the original error so AiRewriteDialog can detect the error type
      throw err;
    }
  }, [aiRewriteBulletId, saveBullet, actions, dispatch]);

  const handleRevertAiRewrite = useCallback((bulletId: string) => {
    actions.removeBulletOverride(bulletId);
    dispatch(
      showSnackbar({
        message: 'AI rewrite reverted.',
        severity: 'info',
      }),
    );
  }, [actions, dispatch]);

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

  const exportResume = async () => {
    const doc = (
      <Document>
        <ResumePDF
          name={draft.metadata.name || resume?.name || "Resume"}
          header={draft.header}
          job={selectedJob}
          bullets={bullets}
          sections={sortedSections}
          projects={projects}
          skills={skills}
          education={education}
          training={training}
          workHistory={workHistory}
          templateId={draft.styling.templateId}
          themeColor={draft.styling.themeColor}
          fontFamily={draft.styling.fontFamily}
          bulletOverrides={draft.bulletOverrides}
        />
      </Document>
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
            
            {draft.currentStep === "personal-info" && (
              <PersonalInfoStep
                name={draft.metadata.name}
                selectedJobId={draft.metadata.jobId}
                jobs={jobs}
                onNameChange={(name) => actions.updateMetadata({ name })}
                onJobChange={(jobId) => actions.updateMetadata({ jobId })}
                onOpenCreateBullet={handleOpenCreateBulletDialog}
              />
            )}

            {draft.currentStep === "contact-header" && (
              <ContactHeaderStep
                header={draft.header}
                onHeaderChange={actions.updateHeader}
                isProfileLoading={isProfileLoading}
              />
            )}

            {draft.currentStep === "experience" && (
              <ExperienceStep
                selectedBulletIds={draft.selections.workHistoryBulletIds}
                onSelectionChange={actions.setWorkHistoryBulletIds}
                highlightedBulletId={newlyCreatedBulletId}
                expandedWorkHistoryId={primaryAssociatedWorkHistoryId}
                onAiRewrite={aiEnabled ? handleOpenAiRewrite : undefined}
                bulletOverrides={draft.bulletOverrides}
                workHistory={workHistory}
                onWorkHistoryChange={setWorkHistory}
              />
            )}

            {draft.currentStep === "projects" && (
              <ProjectsStep
                projects={projects}
                selectedProjectIds={draft.selections.projectIds}
                onSelectionChange={actions.setSelectedProjectIds}
              />
            )}

            {draft.currentStep === "skills" && (
              <SkillsStep
                skills={skills}
                selectedSkillIds={draft.selections.skillIds}
                onSelectionChange={actions.setSelectedSkillIds}
              />
            )}

            {draft.currentStep === "education" && (
              <EducationStep
                sections={draft.sections}
                onSectionsChange={actions.setSections}
              />
            )}

            {draft.currentStep === "review-export" && draft.styling && (
              <ReviewExportStep
                selectedBulletCount={selectedBulletCount}
                selectedJobCount={selectedJobCount}
                selectedSkillCount={draft.selections.skillIds.length}
                selectedProjectCount={draft.selections.projectIds.length}
                visibleSectionCount={
                  draft.sections.filter((section) => section.visible !== false)
                    .length
                }
                templateId={draft.styling.templateId}
                themeColor={draft.styling.themeColor}
                fontFamily={draft.styling.fontFamily}
                savedStylingRef={{ current: savedStyling }}
                onTemplateChange={(templateId) => actions.setStyling({ ...draft.styling, templateId })}
                onThemeColorChange={(themeColor) => actions.setStyling({ ...draft.styling, themeColor })}
                onFontFamilyChange={(fontFamily) => actions.setStyling({ ...draft.styling, fontFamily })}
                onResetStyling={() => actions.resetStyling()}
                onPreview={() => setPreviewOpen(true)}
                onSave={async () => {
                  // Update saved reference after save
                  await saveDraft();
                  setSavedStyling({
                    templateId: draft.styling.templateId,
                    themeColor: draft.styling.themeColor,
                    fontFamily: draft.styling.fontFamily,
                  });
                }}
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

      <ResumePdfPreviewPane
        previewOpen={previewOpen}
        onPreviewClose={() => setPreviewOpen(false)}
        name={draft.metadata.name || resume?.name || "Resume"}
        header={draft.header}
        job={selectedJob}
        bullets={bullets}
        sections={sortedSections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
        templateId={draft.styling?.templateId}
        themeColor={draft.styling?.themeColor}
        fontFamily={draft.styling?.fontFamily}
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
      {aiEnabled && aiRewriteBulletId && (
        <AiRewriteDialog
          open={aiRewriteDialogOpen}
          bulletId={aiRewriteBulletId}
          originalText={aiRewriteOriginalText}
          jobId={draft.metadata.jobId ?? undefined}
          onClose={handleCloseAiRewrite}
          onAccept={handleAcceptAiRewrite}
          onRevert={() => handleRevertAiRewrite(aiRewriteBulletId)}
          setBulletOverride={actions.setBulletOverride}
          editBulletOverride={actions.editBulletOverride}
        />
      )}
    </Box>
  );
}
