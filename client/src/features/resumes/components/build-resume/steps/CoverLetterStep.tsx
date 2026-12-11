import { useEffect, useRef } from 'react';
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
} from '@mui/material';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useAppDispatch } from '@/app/hooks';
import { CoverLetterContentFields } from '@/features/coverLetters/components/CoverLetterContentFields';
import { CoverLetterPreviewContent } from '@/features/coverLetters/components/CoverLetterPreviewContent';
import {
  useCreateCoverLetterTemplateMutation,
  useGetCoverLetterTemplatesQuery,
} from '@/features/coverLetters/coverLetterTemplatesApi';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import type { FontFamily, ResumeBuilderCoverLetterDraft } from '@/features/resumes/components/build-resume/types';
import { showSnackbar } from '@/features/ui/uiSlice';
import type { Job } from '@/services/jobs';

interface CoverLetterStepProps {
  coverLetter: ResumeBuilderCoverLetterDraft;
  onDraftChange: (update: Partial<ResumeBuilderCoverLetterDraft>) => void;
  selectedJob?: Job;
}

interface CoverLetterFormValues {
  name: string;
  category: string;
  content: CoverLetterContent;
  fontFamily?: FontFamily;
}

const CATEGORY_OPTIONS = ['Technical', 'Management', 'Creative'];
const FONT_OPTIONS: FontFamily[] = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora', 'Arial'];
const EXAMPLES: Record<string, { title: string; points: string[] }> = {
  Technical: { title: 'Technical example', points: ['Connect one achievement to the role.', 'Describe the technical outcome.', 'Close with collaboration and ownership.'] },
  Management: { title: 'Management example', points: ['Lead with team outcomes.', 'Show stakeholder alignment.', 'Close with people leadership.'] },
  Creative: { title: 'Creative example', points: ['Anchor the opening in audience fit.', 'Connect portfolio outcomes to the brief.', 'Close with voice and collaboration.'] },
};

function buildKeywordPrompts(job?: Job): string[] {
  const prompts = Array.from(new Set((job?.keywords ?? []).map((keyword) => keyword.text.trim()).filter(Boolean)))
    .slice(0, 5)
    .map((keyword) => `Address "${keyword}" with one concrete example from your resume.`);
  if (prompts.length > 0) return prompts;
  if (job?.title && job.company) {
    return [`Name the ${job.title} role and ${job.company} in your opening.`, 'Connect one achievement to the job’s most important outcome.'];
  }
  return ['Select a job to unlock keyword-based writing prompts.'];
}

export default function CoverLetterStep({ coverLetter, onDraftChange, selectedJob }: CoverLetterStepProps) {
  const dispatch = useAppDispatch();
  const { data: templates = [], isLoading: isTemplatesLoading } = useGetCoverLetterTemplatesQuery();
  const [createTemplate, { isLoading: isSavingTemplate }] = useCreateCoverLetterTemplateMutation();
  const previousRef = useRef<CoverLetterFormValues | null>(null);
  const { control, setValue, watch, getValues, formState: { errors } } = useForm<CoverLetterFormValues>({
    defaultValues: {
      name: coverLetter.templateName ?? '',
      category: coverLetter.category ?? '',
      content: coverLetter.content,
      fontFamily: coverLetter.fontFamily,
    },
  });
  const name = useWatch({ control, name: 'name' });
  const category = useWatch({ control, name: 'category' });
  const content = useWatch({ control, name: 'content' });
  const fontFamily = useWatch({ control, name: 'fontFamily' });

  useEffect(() => {
    if (!coverLetter.enabled) return;
    const previous = previousRef.current;
    if (previous && previous.name === name && previous.category === category && previous.content === content && previous.fontFamily === fontFamily) return;
    previousRef.current = { name, category, content, fontFamily };
    onDraftChange({ templateName: name, category, content, fontFamily, dirty: true, hasUserEdited: true });
  }, [category, content, coverLetter.enabled, fontFamily, name, onDraftChange]);

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    const templateName = `${template.name} - ${selectedJob?.company ?? 'Builder'}`;
    previousRef.current = { name: templateName, category: template.category, content: template.content, fontFamily };
    setValue('name', templateName, { shouldDirty: true });
    setValue('category', template.category, { shouldDirty: true });
    setValue('content', template.content, { shouldDirty: true });
    onDraftChange({ enabled: true, templateId: template.id, templateName, category: template.category, content: template.content, dirty: true, hasUserEdited: false });
  };

  const handleSave = async () => {
    const values = getValues();
    if (!values.name.trim() || !values.category.trim()) {
      dispatch(showSnackbar({ message: 'Add a template name and category before saving.', severity: 'error' }));
      return;
    }
    try {
      const created = await createTemplate({ name: values.name.trim(), category: values.category, content: values.content }).unwrap();
      onDraftChange({ templateId: created.id, templateName: created.name, category: created.category, content: created.content, dirty: false });
      dispatch(showSnackbar({ message: 'Cover letter saved as a new template.', severity: 'success' }));
    } catch {
      dispatch(showSnackbar({ message: "Couldn't save the cover letter template. Please try again.", severity: 'error' }));
    }
  };

  const prompts = buildKeywordPrompts(selectedJob);
  const example = EXAMPLES[category || 'Technical'] ?? EXAMPLES.Technical;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" component="h2">Cover Letter</Typography>
        <Typography color="text.secondary">Optionally draft a cover letter from a saved template and use job-linked prompts to tailor it manually.</Typography>
      </Box>
      <FormControlLabel
        control={<Checkbox checked={coverLetter.enabled} onChange={(event) => onDraftChange({ enabled: event.target.checked, dirty: event.target.checked ? coverLetter.dirty : false })} inputProps={{ 'aria-label': 'Include a cover letter in this flow' }} />}
        label="Include a cover letter in this flow"
      />
      {!coverLetter.enabled ? (
        <Alert severity="success">Leave the checkbox unchecked to skip cover-letter authoring and continue to review/export.</Alert>
      ) : (
        <>
          <Alert severity={selectedJob ? 'info' : 'warning'}>
            {selectedJob ? `Writing prompts are tailored to ${selectedJob.title} at ${selectedJob.company}.` : 'Select a job in Personal Info to unlock keyword prompts. You can still draft the letter now.'}
          </Alert>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    <Typography variant="h6">Start from a template</Typography>
                    {isTemplatesLoading ? <CircularProgress size={20} /> : templates.length > 0 ? (
                      <FormControl fullWidth>
                        <InputLabel id="cover-letter-template-label">Template</InputLabel>
                        <Select labelId="cover-letter-template-label" label="Template" value={coverLetter.templateId ?? ''} onChange={(event) => handleTemplateSelect(event.target.value)}>
                          {templates.map((template) => <MenuItem key={template.id} value={template.id}>{template.category}: {template.name}</MenuItem>)}
                        </Select>
                      </FormControl>
                    ) : <Alert severity="warning">No cover letter templates found yet. Start fresh below and save this draft as a template.</Alert>}
                    <Controller name="name" control={control} render={({ field }) => <TextField {...field} label="Template Name" fullWidth />} />
                    <Controller name="category" control={control} render={({ field }) => (
                      <FormControl fullWidth><InputLabel id="cover-letter-category-label">Category</InputLabel><Select {...field} labelId="cover-letter-category-label" label="Category">{CATEGORY_OPTIONS.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select></FormControl>
                    )} />
                    <Controller name="fontFamily" control={control} render={({ field }) => (
                      <FormControl fullWidth><InputLabel id="cover-letter-font-family-label">Font Family</InputLabel><Select {...field} labelId="cover-letter-font-family-label" label="Font Family" value={field.value ?? ''}>{FONT_OPTIONS.map((font) => <MenuItem key={font} value={font} sx={{ fontFamily: font }}>{font}</MenuItem>)}</Select></FormControl>
                    )} />
                  </Stack>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>Structured letter content</Typography>
                  <CoverLetterContentFields control={control} setValue={setValue} watch={watch} errors={errors} fieldNames={{ salutation: 'content.salutation', opening: 'content.opening', body: 'content.body', closing: 'content.closing', signature: 'content.signature' }} />
                </Paper>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2 }}><Typography variant="h6" gutterBottom>Job-linked prompts</Typography><Stack spacing={1}>{prompts.map((prompt) => <Alert key={prompt} severity={selectedJob ? 'info' : 'warning'}>{prompt}</Alert>)}</Stack></Paper>
                <Paper variant="outlined" sx={{ p: 2 }}><Typography variant="h6" gutterBottom>Example by category</Typography><Card variant="outlined"><CardContent><Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{example.title}</Typography>{example.points.map((point) => <Typography key={point} variant="body2" color="text.secondary">{point}</Typography>)}</CardContent></Card></Paper>
                <Paper variant="outlined" sx={{ p: 2 }}><Typography variant="h6" gutterBottom>Live preview</Typography><CoverLetterPreviewContent content={content} personalizationValues={{ company: selectedJob?.company ?? '', jobTitle: selectedJob?.title ?? '', hiringManager: '' }} templateName={name || undefined} fontFamily={fontFamily} /></Paper>
              </Stack>
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}><Button variant="contained" onClick={handleSave} disabled={isSavingTemplate}>Save as New Template</Button></Box>
        </>
      )}
    </Stack>
  );
}
