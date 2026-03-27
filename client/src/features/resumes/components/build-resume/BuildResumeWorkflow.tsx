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
import { getProfile } from "@/services/profile";
import { pdf, Document } from "@react-pdf/renderer";

import {
  useCreateBulletMutation,
  useLinkBulletToWorkHistoryMutation,
} from "@/features/bullets/bulletsApi";
import { useCreateSkillMutation } from "@/features/skills/skillsApi";
import type { Skill } from "@/services/skills";
import type { Resume } from "@/services/resumes";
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
  ResumeBuilderStageId,
} from "@/features/resumes/components/build-resume/types";
import { AiRewriteDialog } from "@/features/resumes/components/build-resume/AiRewriteDialog";
import {
  mergeWorkHistoryBulletsIntoSections,
  mergeSkillsIntoSections,
  mergeProjectsIntoSections,
  toInitialDraft,
} from "@/features/resumes/utils/workflowUtils";

import WorkflowProgressRail from "@/features/resumes/components/build-resume/WorkflowProgressRail";
import StepFooterActions from "@/features/resumes/components/build-resume/StepFooterActions";
import PersonalInfoStep from "@/features/resumes/components/build-resume/steps/PersonalInfoStep";
import ContactHeaderStep from "@/features/resumes/components/build-resume/steps/ContactHeaderStep";
import ExperienceStep from "@/features/resumes/components/build-resume/steps/ExperienceStep";
import ProjectsStep from "@/features/resumes/components/build-resume/steps/ProjectsStep";
import SkillsStep from "@/features/resumes/components/build-resume/steps/SkillsStep";
import EducationStep from "@/features/resumes/components/build-resume/steps/EducationStep";
import CoverLetterStep from "@/features/resumes/components/build-resume/steps/CoverLetterStep";
import ReviewExportStep from "@/features/resumes/components/build-resume/steps/ReviewExportStep";
import ResumePdfPreviewPane from "@/features/resumes/components/build-resume/ResumePdfPreviewPane";
import ResumePDF from "@/features/resumes/components/ResumePDF";
import BulletForm from "@/features/bullets/components/BulletForm";
import SkillEditModal from "@/features/skills/SkillEditModal";
import { TailoringPanel } from "@/features/resumes/components/build-resume/TailoringPanel";
import type { CreateBulletDto, UpdateBulletDto } from "@/services/bullets";
import { useAppDispatch } from "@/app/hooks";
import { showSnackbar } from "@/features/ui/uiSlice";
import { useResumeBuilder } from "@/features/resumes/hooks/useResumeBuilder";
import { useBuilderUrlSync } from "@/features/resumes/hooks/useBuilderUrlSync";
import { useAiEnabled } from "@/features/feature-flags";
import { useAiRewriteDialog } from "@/features/resumes/hooks/useAiRewriteDialog";
import { useBulletDialog } from "@/features/resumes/hooks/useBulletDialog";
import { useSkillDialog } from "@/features/resumes/hooks/useSkillDialog";

const STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: "personal-info", label: "Personal Info" },
  { id: "contact-header", label: "Contact Header" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Organize" },
  { id: "cover-letter", label: "Cover Letter" },
  { id: "review-export", label: "Review & Export" },
];

// D-16 revised: streamlined flow is max 3 steps — no separate organize step
// Organize is inline in Quick Setup via section toggling (D-15, NAV-01)
// Phase 139's manual Organize step is bypassed in streamlined auto-order flow
const STREAMLINED_STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: "quick-setup", label: "Quick Setup" },
  { id: "cover-letter", label: "Cover Letter" },
  { id: "review-export", label: "Review & Export" },
];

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

  // D-14: Streamlined mode when building new resume (no resumeId)
  const isStreamlinedMode = resume === undefined;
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

  // RTK mutation hooks (must be called before they are passed to other hooks)
  const [createBullet] = useCreateBulletMutation();
  const [linkBulletToWorkHistory] = useLinkBulletToWorkHistoryMutation();
  const [createSkill] = useCreateSkillMutation();

  // 2. Local UI state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tailoringPanelOpen, setTailoringPanelOpen] = useState(
    () => initialUrlParams.shouldOpenTailoring,
  );

  // Bullet dialog state (extracted to useBulletDialog hook)
  const bulletDialog = useBulletDialog(
    initialUrlParams.autoCreate === "bullet" && initialUrlParams.keyword
      ? [initialUrlParams.keyword]
      : [],
  );

  // Skill dialog state (extracted to useSkillDialog hook)
  const skillDialog = useSkillDialog({
    createSkill: async (data) => {
      const result = await createSkill(data);
      return { data: result.data as Skill };
    },
    setSkills,
    skillIds: draft.selections.skillIds,
    setSelectedSkillIds: actions.setSelectedSkillIds,
    dispatch,
  });

  // Profile loading state for auto-population (HEADAP-01, HEADAP-02, HEADAP-03, HEADAP-04, HEADAP-06)
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const profileFetchedRef = useRef(false);

  // AI Rewrite dialog state (extracted to useAiRewriteDialog hook)
  const {
    aiRewriteDialogOpen,
    aiRewriteBulletId,
    aiRewriteOriginalText,
    handleOpenAiRewrite,
    handleCloseAiRewrite,
    handleAcceptAiRewrite,
    handleRevertAiRewrite,
    setBulletOverride,
    editBulletOverride,
  } = useAiRewriteDialog({
    saveBullet,
    removeBulletOverride: actions.removeBulletOverride,
    setBulletOverride: actions.setBulletOverride,
    editBulletOverride: actions.editBulletOverride,
    dispatch,
    jobId: draft.metadata.jobId ?? undefined,
  });

  // Track saved styling for dirty-state comparison (use state to avoid render-time ref access)
  const [savedStyling, setSavedStyling] = useState({
    templateId: initialDraft.styling.templateId,
    themeColor: initialDraft.styling.themeColor,
    fontFamily: initialDraft.styling.fontFamily,
  });

  // Debounce refs for auto-save
  const stylingSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionsSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Keep ref to saveDraft to prevent effect re-runs when saveDraft reference changes
  const saveDraftRef = useRef(saveDraft);
  useEffect(() => {
    saveDraftRef.current = saveDraft;
  });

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
      saveDraftRef.current();
    }, 2000);
    return () => {
      // Only clear timeout if we were actually dirty (prevent unnecessary churn when savedStyling changes)
      if (isDirty && stylingSaveTimeoutRef.current) {
        clearTimeout(stylingSaveTimeoutRef.current);
      }
    };
  }, [draft.styling, savedStyling]);

  // Auto-save for section order changes (TPL-05): debounce 2s after section reorder
  useEffect(() => {
    if (sectionsSaveTimeoutRef.current) {
      clearTimeout(sectionsSaveTimeoutRef.current);
    }
    sectionsSaveTimeoutRef.current = setTimeout(() => {
      saveDraftRef.current();
    }, 2000);
    return () => {
      if (sectionsSaveTimeoutRef.current) {
        clearTimeout(sectionsSaveTimeoutRef.current);
      }
    };
  }, [draft.sections]);

  // 4. Derived state
  const activeStages = isStreamlinedMode ? STREAMLINED_STAGES : STAGES;
  const currentIndex = activeStages.findIndex(
    (stage) => stage.id === draft.currentStep,
  );
  const currentStageLabel = activeStages[currentIndex]?.label ?? activeStages[0].label;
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
    if (currentIndex >= activeStages.length - 1) return;
    baseHandleNext(draft.currentStep);
  };

  const handleBack = () => {
    actions.previousStep();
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
      bulletDialog.setCreateBulletInlineFeedback(null);
      const createdBullet = await createBullet(
        data as CreateBulletDto,
      ).unwrap();
      const primaryWorkHistoryId = workHistoryIds[0] ?? null;
      bulletDialog.setNewlyCreatedBulletId(createdBullet.id);
      bulletDialog.setPrimaryAssociatedWorkHistoryId(primaryWorkHistoryId);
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
          bulletDialog.setCreateBulletInlineFeedback({
            severity: "warning",
            message: `Bullet created, but ${failedLinkCount} work history link failed. You can retry linking from Work History.`,
          });
          dispatch(
            showSnackbar({
              message: `Bullet created with partial links. ${failedLinkCount} link failed and can be retried from Work History.`,
              severity: "warning",
            }),
          );
          bulletDialog.closeCreateBulletDialog();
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
      bulletDialog.closeCreateBulletDialog();
    } catch {
      const message =
        "Could not create bullet. Please review your content and try again.";
      bulletDialog.setCreateBulletInlineFeedback({ severity: "error", message });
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

  const exportCoverLetter = async () => {
    if (!draft.coverLetter.enabled) return;

    // Ensure fonts are loaded
    const { registerFonts } = await import('@/features/resumes/utils/fontLoader');
    registerFonts();

    // Sender info from header
    const senderName = draft.header.headerDisplayName || "Applicant";
    const contactParts = [
      draft.header.headerEmail,
      draft.header.headerPhone,
      draft.header.headerLocation,
      draft.header.headerLinkedIn,
      draft.header.headerWebsite,
    ].filter((part): part is string => Boolean(part));

    // Recipient company from selected job
    const recipientCompany = selectedJob?.company;

    // Use styling from draft for themeColor and fontFamily
    const themeColor = draft.styling.themeColor;
    const fontFamily = draft.coverLetter.fontFamily ?? draft.styling.fontFamily;

    // Create the PDF document using CoverLetterPDF
    // Note: CoverLetterPDF already returns a <Document>, so no outer wrapper needed
    const { CoverLetterPDF } = await import('@/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF');

    const doc = (
      <CoverLetterPDF
        name={senderName}
        contactParts={contactParts}
        recipientCompany={recipientCompany}
        content={draft.coverLetter.content}
        themeColor={themeColor}
        fontFamily={fontFamily}
      />
    );

    try {
      const blob = await pdf(doc).toBlob();
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      const fileNameBase = (draft.coverLetter.templateName || draft.metadata.name || 'cover-letter')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'cover-letter';
      link.href = url;
      link.download = `${fileNameBase}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate cover letter PDF:', err);
      dispatch(showSnackbar({
        message: 'Failed to generate cover letter PDF. Please try again.',
        severity: 'error',
      }));
    }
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
            Move through each step to select evidence, organize sections,
            optionally include a cover letter, and export a polished resume.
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
            Step {Math.max(currentIndex + 1, 1)} of {activeStages.length}:{" "}
            {currentStageLabel}
          </Alert>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4, lg: 3 }}>
          {!isStreamlinedMode && (
            <WorkflowProgressRail
              stages={activeStages}
              currentStep={draft.currentStep}
              completedSteps={completedSteps}
              selectedBulletCount={selectedBulletCount}
              selectedJobCount={selectedJobCount}
              onSelectStep={goToStep}
            />
          )}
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
            {bulletDialog.createBulletInlineFeedback && (
              <Alert
                severity={bulletDialog.createBulletInlineFeedback.severity}
                sx={{ mb: 2 }}
              >
                {bulletDialog.createBulletInlineFeedback.message}
              </Alert>
            )}

            {draft.currentStep === "personal-info" && (
              <PersonalInfoStep
                name={draft.metadata.name}
                selectedJobId={draft.metadata.jobId}
                jobs={jobs}
                onNameChange={(name) => actions.updateMetadata({ name })}
                onJobChange={(jobId) => actions.updateMetadata({ jobId })}
                onOpenCreateBullet={bulletDialog.handleOpenCreateBulletDialog}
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
                highlightedBulletId={bulletDialog.newlyCreatedBulletId}
                expandedWorkHistoryId={bulletDialog.primaryAssociatedWorkHistoryId}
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

            {draft.currentStep === "cover-letter" && (
              <CoverLetterStep
                coverLetter={draft.coverLetter}
                onDraftChange={actions.updateCoverLetterDraft}
                selectedJob={selectedJob}
                bullets={bullets}
                workHistoryBulletIds={draft.selections.workHistoryBulletIds}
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
                coverLetterEnabled={draft.coverLetter.enabled}
                onExportCoverLetter={exportCoverLetter}
              />
            )}
          </Paper>

          <StepFooterActions
            disableBack={bulletDialog.isCreateBulletDialogOpen || currentIndex <= 0}
            disableNext={
              bulletDialog.isCreateBulletDialogOpen || currentIndex >= activeStages.length - 1
            }
            modalNavigationLocked={bulletDialog.isCreateBulletDialogOpen}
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
        open={bulletDialog.isCreateBulletDialogOpen}
        onClose={bulletDialog.handleCloseCreateBulletDialog}
        onDirtyChange={bulletDialog.setIsCreateBulletDialogDirty}
        onSubmit={handleCreateBulletSubmit}
        initialTags={bulletDialog.bulletFormInitialTags}
      />
      <SkillEditModal
        isOpen={skillDialog.isCreateSkillDialogOpen}
        onClose={() => skillDialog.setIsCreateSkillDialogOpen(false)}
        onSave={skillDialog.handleCreateSkillSave}
        skill={
          skillDialog.skillFormInitialName ? { name: skillDialog.skillFormInitialName } : undefined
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
          onOpenCreateBullet={bulletDialog.handleOpenCreateBulletDialog}
          onOpenCreateSkill={skillDialog.handleOpenCreateSkillDialog}
        />
      )}
      <Dialog
        open={bulletDialog.isDiscardConfirmOpen}
        onClose={bulletDialog.handleCancelDiscard}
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
          <Button onClick={bulletDialog.handleCancelDiscard}>Keep editing</Button>
          <Button color="error" onClick={bulletDialog.handleConfirmDiscard}>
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
          setBulletOverride={setBulletOverride}
          editBulletOverride={editBulletOverride}
        />
      )}
    </Box>
  );
}
