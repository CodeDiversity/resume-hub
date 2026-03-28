import { useEffect, useRef, useState, useCallback } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AutoFixHigh as AiIcon } from "@mui/icons-material";
import { Controller, useForm, useWatch, type Path, type PathValue } from "react-hook-form";

import { useAppDispatch } from "@/app/hooks";
import { CoverLetterContentFields } from "@/features/coverLetters/components/CoverLetterContentFields";
import { CoverLetterPreviewContent } from "@/features/coverLetters/components/CoverLetterPreviewContent";
import {
  useCreateCoverLetterTemplateMutation,
  useGetCoverLetterTemplatesQuery,
} from "@/features/coverLetters/coverLetterTemplatesApi";
import { AiCoverLetterAssistDialog } from "@/features/coverLetters/components/AiCoverLetterAssistDialog";
import { CoverLetterReviewBanner } from "@/features/coverLetters/components/CoverLetterReviewBanner";
import { generateDraft, regenerateBlock } from "@/features/coverLetters/coverLetterAi";
import { AiFlagWrapper } from "@/features/feature-flags/AiFlagWrapper";
import type { CoverLetterContent } from "@/features/coverLetters/types/coverLetter";
import type { FontFamily } from "@/features/resumes/components/build-resume/types";
import { showSnackbar } from "@/features/ui/uiSlice";
import type { Job } from "@/services/jobs";
import type { Bullet } from "@/services/bullets";
import type { ResumeBuilderCoverLetterDraft } from "@/features/resumes/components/build-resume/types";
import { useAiEnabled } from "@/features/feature-flags/useFeatureFlag";
import { selectBulletsKeywordMatch, selectBulletsLLMAssisted } from "@/features/resumes/utils/bulletSelection";

interface CoverLetterStepProps {
  coverLetter: ResumeBuilderCoverLetterDraft;
  onDraftChange: (update: Partial<ResumeBuilderCoverLetterDraft>) => void;
  selectedJob?: Job;
  bullets: Bullet[];
  workHistoryBulletIds: string[];
}

interface CoverLetterFormValues {
  name: string;
  category: string;
  content: CoverLetterContent;
  fontFamily?: FontFamily;
}

const CATEGORY_OPTIONS = ["Technical", "Management", "Creative"];

const COVER_LETTER_FONT_OPTIONS: FontFamily[] = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora', 'Arial'];

const EXAMPLE_LETTERS: Record<string, { title: string; points: string[] }> = {
  Technical: {
    title: "Technical example",
    points: [
      "Open with the role and the product or platform problem that caught your attention.",
      "Use one paragraph to connect a resume bullet to a matching technical keyword from the job.",
      "Close with collaboration, ownership, or shipping velocity instead of generic enthusiasm.",
    ],
  },
  Management: {
    title: "Management example",
    points: [
      "Lead with team outcomes, cross-functional alignment, or delivery responsibility.",
      "Tie one body paragraph to stakeholder communication and prioritization.",
      "End by reinforcing people leadership or execution rhythm relevant to the role.",
    ],
  },
  Creative: {
    title: "Creative example",
    points: [
      "Anchor the opening in brand, audience, or storytelling fit.",
      "Use body paragraphs to link portfolio-style achievements to the brief.",
      "Close by emphasizing voice, taste, and collaboration with partners.",
    ],
  },
};

function buildKeywordPrompts(job?: Job): string[] {
  const keywordPrompts = Array.from(
    new Set((job?.keywords ?? []).map((keyword) => keyword.text.trim()).filter(Boolean)),
  )
    .slice(0, 5)
    .map((keyword) => `Address "${keyword}" with one concrete example from your resume.`);

  if (keywordPrompts.length > 0) {
    return keywordPrompts;
  }

  if (job?.title && job.company) {
    return [
      `Name the ${job.title} role and ${job.company} in your opening to make the letter specific.`,
      "Use one body paragraph to connect a resume bullet to the job's most important outcome.",
    ];
  }

  return [
    "Select a job to unlock keyword-based prompts and a more personalized preview.",
  ];
}

export default function CoverLetterStep({
  coverLetter,
  onDraftChange,
  selectedJob,
  bullets,
  workHistoryBulletIds,
}: CoverLetterStepProps) {
  const dispatch = useAppDispatch();
  const { data: templates = [], isLoading: isTemplatesLoading } = useGetCoverLetterTemplatesQuery();
  const [createTemplate, { isLoading: isSavingTemplate }] = useCreateCoverLetterTemplateMutation();
  const keywordPrompts = buildKeywordPrompts(selectedJob);
  const aiEnabled = useAiEnabled();

  const {
    control,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<CoverLetterFormValues>({
    defaultValues: {
      name: coverLetter.templateName ?? "",
      category: coverLetter.category ?? "",
      content: coverLetter.content,
      fontFamily: coverLetter.fontFamily,
    },
  });

  const watchedName = useWatch({ control, name: "name" });
  const watchedCategory = useWatch({ control, name: "category" });
  const watchedContent = useWatch({ control, name: "content" });
  const watchedFontFamily = useWatch({ control, name: "fontFamily" });

  const prevContentRef = useRef<{ templateName: string; category: string; content: CoverLetterContent; fontFamily?: FontFamily } | null>(null);

  const [showAiDialog, setShowAiDialog] = useState(false);
  const [isAutoPilotLoading, setIsAutoPilotLoading] = useState(false);
  const [isSelectingBullets, setIsSelectingBullets] = useState(false);
  const [isAutoPilotError, setIsAutoPilotError] = useState<string | null>(null);
  const [generatedDraft, setGeneratedDraft] = useState<CoverLetterContent | null>(null);
  const [overallConfidence, setOverallConfidence] = useState<'high' | 'medium' | 'low' | null>(null);
  const [showReviewBanner, setShowReviewBanner] = useState(false);
  const [perBlockConfidence, setPerBlockConfidence] = useState<Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', 'high' | 'medium' | 'low'> | null>(null);
  const [regeneratingBlock, setRegeneratingBlock] = useState<'salutation' | 'opening' | 'body' | 'closing' | 'signature' | null>(null);
  const [fabricatedFactsByBlock, setFabricatedFactsByBlock] = useState<Record<string, string[]>>({});
  const [originalContentPerBlock, setOriginalContentPerBlock] = useState<Record<string, string>>({});

  // Populate form fields from generated draft so user sees AI content immediately
  useEffect(() => {
    if (generatedDraft) {
      setValue('content', generatedDraft, { shouldDirty: true });
    }
  }, [generatedDraft, setValue]);

  const handleAcceptDraft = useCallback((content: CoverLetterContent) => {
    setValue('content', content, { shouldDirty: true });
    onDraftChange({
      content,
      dirty: true,
      hasUserEdited: true,  // User explicitly accepted AI content
    });
  }, [setValue, onDraftChange]);

  const handleAcceptAll = useCallback(() => {
    if (generatedDraft) {
      // Capture content before clearing generatedDraft (closures capture variable reference)
      const contentToAccept = generatedDraft;
      // Clear generatedDraft FIRST so useEffect doesn't re-fire after setValue triggers re-render
      setGeneratedDraft(null);
      setShowReviewBanner(false);
      setValue('content', contentToAccept, { shouldDirty: true });
      onDraftChange({
        content: contentToAccept,
        dirty: true,
        hasUserEdited: true,  // User accepted AI content
      });
      setFabricatedFactsByBlock({});
      setOriginalContentPerBlock({});
    }
  }, [generatedDraft, setValue, onDraftChange]);

  const handleEdit = useCallback(() => {
    // User wants to edit the draft - show inline but don't apply
    // Stay in current state, user can manually edit
    setShowReviewBanner(false);
  }, []);

  const handleDiscard = useCallback(() => {
    setGeneratedDraft(null);
    setOverallConfidence(null);
    setPerBlockConfidence(null);
    setShowReviewBanner(false);
    setFabricatedFactsByBlock({});
    // Do NOT clear hasUserEdited - user's manual edits remain
    // hasUserEdited only clears on template re-select or explicit revert
  }, []);

  const handleAcceptBlock = useCallback((blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature', content: string) => {
    if (blockName === 'body' && generatedDraft) {
      // Body is an array - apply all body paragraphs
      const bodyContent = generatedDraft.body ?? [];
      setValue('content.body', bodyContent, { shouldDirty: true });
      onDraftChange({ content: { ...watchedContent, body: bodyContent }, dirty: true, hasUserEdited: true });
    } else {
      setValue(`content.${blockName}` as Path<CoverLetterFormValues>, content as PathValue<CoverLetterFormValues, Path<CoverLetterFormValues>>, { shouldDirty: true });
      onDraftChange({ content: { ...watchedContent, [blockName]: content }, dirty: true, hasUserEdited: true });
    }
  }, [generatedDraft, setValue, onDraftChange, watchedContent]);

  const handleRejectBlock = useCallback((blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => {
    if (!generatedDraft) return;

    // Create a new draft with the specific block cleared
    const newDraft = { ...generatedDraft };
    if (blockName === 'body') {
      newDraft.body = [];
    } else {
      (newDraft as Record<string, unknown>)[blockName] = '';
    }

    // Check if all blocks are now empty - if so, clear draft entirely
    const isEmpty = !newDraft.salutation && !newDraft.opening && newDraft.body.length === 0 && !newDraft.closing && !newDraft.signature;

    if (isEmpty) {
      setGeneratedDraft(null);
      setShowReviewBanner(false);
      setOverallConfidence(null);
      setPerBlockConfidence(null);
    } else {
      setGeneratedDraft(newDraft as CoverLetterContent);
    }
  }, [generatedDraft]);

  const handleRegenerateBlock = useCallback(async (blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => {
    if (!selectedJob || !generatedDraft) return;

    setRegeneratingBlock(blockName);

    // Build other blocks context for tone consistency
    const otherBlocksContext = Object.entries(generatedDraft)
      .filter(([name]) => name !== blockName && name !== 'body')
      .map(([name, value]) => `${name}: ${value}`)
      .join('\n');

    let resumeBullets: string[] = [];
    try {
      if (aiEnabled) {
        resumeBullets = await selectBulletsLLMAssisted(bullets, selectedJob, workHistoryBulletIds);
      } else {
        resumeBullets = selectBulletsKeywordMatch(bullets, selectedJob.jobDescription ?? '', workHistoryBulletIds);
      }
    } catch {
      resumeBullets = [];
    }

    try {
      // Ensure body array has at least one element to satisfy server-side @ArrayMinSize(1) validation
      const templateBlocks = {
        ...watchedContent,
        body: watchedContent.body.length > 0 ? watchedContent.body : [''],
      };
      // Truncate each bullet to 500 chars to satisfy server-side @MaxLength(500) validation
      const truncatedBullets = resumeBullets.map(b => b.slice(0, 500));
      const result = await regenerateBlock({
        blockName,
        templateBlocks,
        jobDescription: selectedJob.jobDescription ?? '',
        jobTitle: selectedJob.title ?? '',
        company: selectedJob.company ?? '',
        resumeBullets: truncatedBullets,
        otherBlocksContext,
      });

      // Update the per-block draft and confidence
      setGeneratedDraft(prev => prev ? { ...prev, [blockName]: result.content } : prev);
      setPerBlockConfidence(prev => prev ? { ...prev, [blockName]: result.confidence } : prev);
      // Update fabricated facts for this block (replace with new values)
      setFabricatedFactsByBlock(prev => {
        const current = prev ?? {};
        return { ...current, [blockName]: result.fabricatedFacts ?? [] };
      });
    } catch (err) {
      dispatch(showSnackbar({
        message: 'Failed to regenerate block. Please try again.',
        severity: 'error',
      }));
    } finally {
      setRegeneratingBlock(null);
    }
  }, [selectedJob, generatedDraft, watchedContent, bullets, workHistoryBulletIds, aiEnabled, dispatch]);

  useEffect(() => {
    if (!coverLetter.enabled) {
      return;
    }

    // Only update if values have actually changed (prevent infinite loops)
    const prev = prevContentRef.current;
    const hasNameChanged = prev === null || watchedName !== prev.templateName;
    const hasCategoryChanged = prev === null || watchedCategory !== prev.category;
    const hasContentChanged = prev === null || watchedContent !== prev.content;
    const hasFontFamilyChanged = prev === null || watchedFontFamily !== prev.fontFamily;

    if (!hasNameChanged && !hasCategoryChanged && !hasContentChanged && !hasFontFamilyChanged) {
      return;
    }

    prevContentRef.current = {
      templateName: watchedName,
      category: watchedCategory,
      content: watchedContent,
      fontFamily: watchedFontFamily,
    };

    // D-08: Clear error state when user manually edits any block content
    setIsAutoPilotError(null);
    onDraftChange({
      templateName: watchedName,
      category: watchedCategory,
      content: watchedContent,
      fontFamily: watchedFontFamily,
      dirty: true,
      hasUserEdited: true,
    });
  }, [coverLetter.enabled, onDraftChange, watchedCategory, watchedContent, watchedName, watchedFontFamily]);

  const selectedTemplateId = coverLetter.templateId ?? "";
  const exampleCategory = watchedCategory || "Technical";
  const exampleLetter = EXAMPLE_LETTERS[exampleCategory] ?? EXAMPLE_LETTERS.Technical;

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    // Update ref BEFORE setValue to prevent useEffect override of hasUserEdited: false
    prevContentRef.current = {
      templateName: `${template.name} - ${selectedJob?.company ?? "Builder"}`,
      category: template.category,
      content: template.content,
      fontFamily: watchedFontFamily,
    };

    setValue("name", `${template.name} - ${selectedJob?.company ?? "Builder"}`, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("category", template.category, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("content", template.content, {
      shouldDirty: true,
      shouldValidate: true,
    });

    onDraftChange({
      enabled: true,
      templateId: template.id,
      templateName: `${template.name} - ${selectedJob?.company ?? "Builder"}`,
      category: template.category,
      content: template.content,
      dirty: true,
      hasUserEdited: false,  // Reset edit-lock when selecting fresh template
    });
  };

  const handleAutoPilot = useCallback(async () => {
    if (!selectedJob) {
      setIsAutoPilotError('Select a job first to use Auto-Pilot.');
      return;
    }

    setIsAutoPilotLoading(true);
    setIsAutoPilotError(null);
    setGeneratedDraft(null);
    setIsSelectingBullets(true);

    let resumeBullets: string[] = [];

    try {
      // Select bullets based on AI feature flag (aiEnabled is called at component top level, not inside this callback)
      if (aiEnabled) {
        resumeBullets = await selectBulletsLLMAssisted(bullets, selectedJob, workHistoryBulletIds);
      } else {
        resumeBullets = selectBulletsKeywordMatch(bullets, selectedJob.jobDescription ?? '', workHistoryBulletIds);
      }
    } catch (_err) {
      // Bullet selection failure is non-blocking — warn and proceed with empty bullets
      dispatch(showSnackbar({
        message: "Couldn't select relevant bullets. Generating with general content.",
        severity: 'warning',
      }));
      resumeBullets = [];
    } finally {
      setIsSelectingBullets(false);
    }

    try {
      const currentValues = getValues();
      // Ensure body array has at least one element to satisfy server-side @ArrayMinSize(1) validation
      const templateBlocks = {
        ...currentValues.content,
        body: currentValues.content.body.length > 0
          ? currentValues.content.body
          : [''],
      };
      // Truncate each bullet to 500 chars to satisfy server-side @MaxLength(500) validation
      const truncatedBullets = resumeBullets.map(b => b.slice(0, 500));
      const result = await generateDraft({
        templateBlocks,
        jobDescription: selectedJob.jobDescription ?? '',
        jobTitle: selectedJob.title ?? '',
        company: selectedJob.company ?? '',
        resumeBullets: truncatedBullets,
      });
      setGeneratedDraft(result.content);
      setOverallConfidence(result.confidence);
      if (result.blockConfidence) {
        setPerBlockConfidence(result.blockConfidence);
      }
      if (result.fabricatedFactsByBlock) {
        setFabricatedFactsByBlock(result.fabricatedFactsByBlock);
      }
      // Store original template content for diff display
      setOriginalContentPerBlock({
        salutation: currentValues.content.salutation,
        opening: currentValues.content.opening,
        body: currentValues.content.body.join('\n\n'),
        closing: currentValues.content.closing,
        signature: currentValues.content.signature,
      });
      setShowReviewBanner(true);
      // Store the draft for the banner - don't auto-apply
    } catch (err) {
      setIsAutoPilotError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
      // Do NOT populate blocks on error - per Phase 131 spec
    } finally {
      setIsAutoPilotLoading(false);
    }
  }, [selectedJob, bullets, workHistoryBulletIds, getValues, dispatch, aiEnabled]);

  const handleSaveAsNewTemplate = async () => {
    const values = getValues();

    if (!values.name.trim() || !values.category.trim()) {
      dispatch(
        showSnackbar({
          message: "Add a template name and category before saving.",
          severity: "error",
        }),
      );
      return;
    }

    try {
      const created = await createTemplate({
        name: values.name.trim(),
        category: values.category,
        content: values.content,
      }).unwrap();

      onDraftChange({
        templateId: created.id,
        templateName: created.name,
        category: created.category,
        content: created.content,
        dirty: false,
      });

      dispatch(
        showSnackbar({
          message: "Cover letter saved as a new template.",
          severity: "success",
        }),
      );
    } catch {
      dispatch(
        showSnackbar({
          message: "Couldn't save the cover letter template. Please try again.",
          severity: "error",
        }),
      );
    }
  };

  // Auto-Pilot button state: disabled when no job, cover letter disabled, or user has edited
  const canAutoPilot = coverLetter.enabled && selectedJob && !coverLetter.hasUserEdited;
  const autoPilotTooltip = !selectedJob ? 'Select a job first' : !coverLetter.hasUserEdited ? '' : 'Auto-Pilot disabled — you have edited this cover letter. Clear to re-enable.';

  return (
    <Stack spacing={3}>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h4" component="h2">
            Cover Letter
          </Typography>
          <AiFlagWrapper>
            <Button
              variant="contained"
              startIcon={isAutoPilotLoading ? <CircularProgress size={20} color="inherit" /> : <AiIcon />}
              onClick={handleAutoPilot}
              disabled={!canAutoPilot || isAutoPilotLoading}
              title={autoPilotTooltip}
            >
              {isAutoPilotLoading ? (isSelectingBullets ? 'Selecting bullets...' : 'Generating...') : 'Auto-Pilot'}
            </Button>
          </AiFlagWrapper>
        </Box>
        <Typography color="text.secondary">
          Optionally add a cover letter before review/export. Start from one of your saved templates, use the
          job context for prompts, and save a new version when you are happy with the draft.
        </Typography>
      </Box>

      <FormControlLabel
        control={
          <Checkbox
            checked={coverLetter.enabled}
            onChange={(event) =>
              onDraftChange({
                enabled: event.target.checked,
                dirty: event.target.checked ? coverLetter.dirty : false,
              })
            }
            inputProps={{
              "aria-label": "Include a cover letter in this flow",
            }}
          />
        }
        label="Include a cover letter in this flow"
      />

      {!coverLetter.enabled ? (
        <Alert severity="success">
          Leave the checkbox unchecked to skip cover-letter authoring and continue to review/export.
        </Alert>
      ) : (
        <>
          {!selectedJob ? (
            <Alert severity="warning">
              Select a job in Personal Info to unlock keyword prompts and a personalized preview. You can still
              draft the letter content now.
            </Alert>
          ) : (
            <Alert severity="info">
              Guidance is tailored to {selectedJob.title} at {selectedJob.company}. This step suggests what to
              emphasize, but it does not auto-write the letter for you.
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        Start from a template
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Pick an existing template as your starting point. Editing here works on a builder copy, and
                        saving creates a new template rather than silently overwriting the original.
                      </Typography>
                    </Box>

                    {isTemplatesLoading ? (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <CircularProgress size={20} />
                        <Typography variant="body2">Loading cover letter templates...</Typography>
                      </Stack>
                    ) : templates.length > 0 ? (
                      <FormControl fullWidth>
                        <InputLabel id="cover-letter-template-label">Template</InputLabel>
                        <Select
                          labelId="cover-letter-template-label"
                          label="Template"
                          value={selectedTemplateId}
                          onChange={(event) => handleTemplateSelect(event.target.value)}
                        >
                          {templates.map((template) => (
                            <MenuItem key={template.id} value={template.id}>
                              {template.category}: {template.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <Alert severity="warning">
                        No cover letter templates found yet. You can start fresh below and save this draft as a new
                        template.
                      </Alert>
                    )}

                    <Controller
                      name="name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Template Name"
                          placeholder="Technical Builder Draft"
                          fullWidth
                        />
                      )}
                    />

                    <Controller
                      name="category"
                      control={control}
                      render={({ field }) => (
                        <FormControl fullWidth>
                          <InputLabel id="cover-letter-category-label">Category</InputLabel>
                          <Select {...field} labelId="cover-letter-category-label" label="Category">
                            {CATEGORY_OPTIONS.map((category) => (
                              <MenuItem key={category} value={category}>
                                {category}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                    />

                    <Controller
                      name="fontFamily"
                      control={control}
                      render={({ field }) => (
                        <FormControl fullWidth sx={{ mt: 2 }}>
                          <InputLabel id="cover-letter-font-family-label">Font Family</InputLabel>
                          <Select
                            {...field}
                            labelId="cover-letter-font-family-label"
                            label="Font Family"
                            value={field.value ?? ''}
                            onChange={(event) => {
                              field.onChange(event.target.value as FontFamily);
                              onDraftChange({
                                fontFamily: event.target.value as FontFamily,
                                dirty: true,
                              });
                            }}
                          >
                            {COVER_LETTER_FONT_OPTIONS.map((font) => (
                              <MenuItem key={font} value={font} sx={{ fontFamily: font }}>
                                {font}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                    />
                  </Stack>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Structured letter content
                  </Typography>
                  <CoverLetterContentFields
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    errors={errors}
                    fieldNames={{
                      salutation: "content.salutation",
                      opening: "content.opening",
                      body: "content.body",
                      closing: "content.closing",
                      signature: "content.signature",
                    }}
                    showReviewBanner={showReviewBanner}
                    overallConfidence={overallConfidence}
                    perBlockConfidence={perBlockConfidence}
                    reviewMode="per-block"
                    generatedDraft={generatedDraft ?? undefined}
                    onAcceptBlock={handleAcceptBlock}
                    onRejectBlock={handleRejectBlock}
                    onRegenerateBlock={handleRegenerateBlock}
                    isRegeneratingBlock={regeneratingBlock}
                    originalContentPerBlock={originalContentPerBlock}
                    fabricatedFactsPerBlock={fabricatedFactsByBlock}
                    draftContentPerBlock={generatedDraft ? {
                      salutation: generatedDraft.salutation,
                      opening: generatedDraft.opening,
                      body: generatedDraft.body.join('\n\n'),
                      closing: generatedDraft.closing,
                      signature: generatedDraft.signature,
                    } : undefined}
                  />
                </Paper>

                {showReviewBanner && generatedDraft && overallConfidence && (
                  <CoverLetterReviewBanner
                    confidence={overallConfidence}
                    onAcceptAll={handleAcceptAll}
                    onEdit={handleEdit}
                    onDiscard={handleDiscard}
                    perBlockConfidence={perBlockConfidence}
                    hasError={!!isAutoPilotError}
                  />
                )}

                {isAutoPilotError && (
                  <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    action={
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          onClick={handleAutoPilot}
                        >
                          Retry
                        </Button>
                        <Button size="small" onClick={() => setIsAutoPilotError(null)}>
                          Dismiss
                        </Button>
                      </Stack>
                    }
                  >
                    {isAutoPilotError}
                  </Alert>
                )}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Job-linked prompts
                  </Typography>
                  <Stack spacing={1}>
                    {keywordPrompts.map((prompt) => (
                      <Alert key={prompt} severity={selectedJob ? "info" : "warning"}>
                        {prompt}
                      </Alert>
                    ))}
                  </Stack>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Example by category
                  </Typography>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                        {exampleLetter.title}
                      </Typography>
                      <Stack spacing={1}>
                        {exampleLetter.points.map((point) => (
                          <Typography key={point} variant="body2" color="text.secondary">
                            {point}
                          </Typography>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Live preview
                  </Typography>
                  <CoverLetterPreviewContent
                    content={watchedContent}
                    personalizationValues={{
                      company: selectedJob?.company ?? "",
                      jobTitle: selectedJob?.title ?? "",
                      hiringManager: "",
                    }}
                    templateName={watchedName || undefined}
                    fontFamily={coverLetter.fontFamily}
                  />
                </Paper>
              </Stack>
            </Grid>
          </Grid>

          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              onClick={handleSaveAsNewTemplate}
              disabled={isSavingTemplate}
            >
              Save as New Template
            </Button>
          </Box>
        </>
      )}

      <AiCoverLetterAssistDialog
        open={showAiDialog}
        onClose={() => setShowAiDialog(false)}
        templateBlocks={watchedContent}
        jobDescription={selectedJob?.jobDescription ?? ''}
        jobTitle={selectedJob?.title ?? ''}
        company={selectedJob?.company ?? ''}
        onAcceptDraft={handleAcceptDraft}
      />
    </Stack>
  );
}
