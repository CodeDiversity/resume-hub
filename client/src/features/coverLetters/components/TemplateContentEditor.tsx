import { Box, TextField, Button, IconButton, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { type UseFormSetValue, type UseFormWatch, Controller, type Control } from 'react-hook-form';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

type FormErrors = {
  name?: { message?: string };
  category?: { message?: string };
  content?: {
    salutation?: { message?: string };
    opening?: { message?: string };
    body?: { [key: number]: { message?: string } } | { message?: string };
    closing?: { message?: string };
    signature?: { message?: string };
  };
};

interface TemplateContentEditorProps {
  control: Control<{ name: string; category: string; content: CoverLetterContent }>;
  setValue: UseFormSetValue<{ name: string; category: string; content: CoverLetterContent }>;
  watch: UseFormWatch<{ name: string; category: string; content: CoverLetterContent }>;
  errors: FormErrors;
}

const PLACEHOLDERS = {
  salutation: 'Dear Hiring Manager,',
  opening: 'I am writing to express my interest in the position...',
  closing: 'Thank you for your consideration...',
  signature: 'Best regards,',
};

export default function TemplateContentEditor({ control, setValue, watch, errors }: TemplateContentEditorProps) {
  const bodyArray = watch('content.body') ?? [''];

  const addBodySection = () => {
    const current = watch('content.body') ?? [];
    setValue('content.body', [...current, '']);
  };

  const removeBodySection = (index: number) => {
    const current = watch('content.body') ?? [];
    if (current.length > 1) {
      setValue('content.body', current.filter((_, i) => i !== index));
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Salutation */}
      <Controller
        name="content.salutation"
        control={control}
        defaultValue=""
        render={({ field }) => (
          <TextField
            {...field}
            label="Salutation"
            placeholder={PLACEHOLDERS.salutation}
            multiline
            rows={2}
            fullWidth
            error={!!errors.content?.salutation}
            helperText={errors.content?.salutation?.message}
          />
        )}
      />

      {/* Opening */}
      <Controller
        name="content.opening"
        control={control}
        defaultValue=""
        render={({ field }) => (
          <TextField
            {...field}
            label="Opening"
            placeholder={PLACEHOLDERS.opening}
            multiline
            rows={3}
            fullWidth
            error={!!errors.content?.opening}
            helperText={errors.content?.opening?.message}
          />
        )}
      />

      {/* Body sections */}
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Body
        </Typography>
        <Stack spacing={2}>
          {bodyArray.map((_, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <Controller
                name={`content.body.${index}` as const}
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={`Body Section ${index + 1}`}
                    placeholder="Enter a body paragraph..."
                    multiline
                    rows={4}
                    fullWidth
                    error={!!(errors.content?.body as Record<number, { message?: string }>)?.[index]?.message}
                    helperText={(errors.content?.body as Record<number, { message?: string }>)?.[index]?.message}
                  />
                )}
              />
              {bodyArray.length > 1 && (
                <IconButton
                  onClick={() => removeBodySection(index)}
                  sx={{ mt: 1 }}
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              )}
            </Box>
          ))}
        </Stack>
        <Button
          startIcon={<AddIcon />}
          onClick={addBodySection}
          sx={{ mt: 1 }}
          size="small"
        >
          Add Body Section
        </Button>
      </Box>

      {/* Closing */}
      <Controller
        name="content.closing"
        control={control}
        defaultValue=""
        render={({ field }) => (
          <TextField
            {...field}
            label="Closing"
            placeholder={PLACEHOLDERS.closing}
            multiline
            rows={2}
            fullWidth
            error={!!errors.content?.closing}
            helperText={errors.content?.closing?.message}
          />
        )}
      />

      {/* Signature */}
      <Controller
        name="content.signature"
        control={control}
        defaultValue=""
        render={({ field }) => (
          <TextField
            {...field}
            label="Signature"
            placeholder={PLACEHOLDERS.signature}
            multiline
            rows={2}
            fullWidth
            error={!!errors.content?.signature}
            helperText={errors.content?.signature?.message}
          />
        )}
      />
    </Box>
  );
}
