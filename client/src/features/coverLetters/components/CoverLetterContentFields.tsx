import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { Box, Button, IconButton, Stack, TextField, Typography } from '@mui/material';
import {
  Controller,
  type Control,
  type FieldErrors,
  type FieldValues,
  type Path,
  type PathValue,
  type UseFormSetValue,
  type UseFormWatch,
} from 'react-hook-form';

const PLACEHOLDERS = {
  salutation: 'Dear Hiring Manager,',
  opening: 'I am writing to express my interest in the position...',
  closing: 'Thank you for your consideration...',
  signature: 'Best regards,',
};

interface CoverLetterContentFieldsProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  setValue: UseFormSetValue<TFieldValues>;
  watch: UseFormWatch<TFieldValues>;
  errors: FieldErrors<TFieldValues>;
  fieldNames: {
    salutation: Path<TFieldValues>;
    opening: Path<TFieldValues>;
    body: Path<TFieldValues>;
    closing: Path<TFieldValues>;
    signature: Path<TFieldValues>;
  };
}

function getMessageAtPath(source: unknown, path: string): string | undefined {
  const value = path.split('.').reduce<unknown>((current, key) => {
    if (current === null || current === undefined) return undefined;
    if (Array.isArray(current)) return current[Number(key)];
    if (typeof current === 'object') return (current as Record<string, unknown>)[key];
    return undefined;
  }, source);

  if (typeof value === 'object' && value !== null && 'message' in value) {
    const message = (value as { message?: unknown }).message;
    return typeof message === 'string' ? message : undefined;
  }
  return undefined;
}

export function CoverLetterContentFields<TFieldValues extends FieldValues>({
  control,
  setValue,
  watch,
  errors,
  fieldNames,
}: CoverLetterContentFieldsProps<TFieldValues>) {
  const bodySections = (watch(fieldNames.body) as string[] | undefined) ?? [''];

  const addBodySection = () => {
    const current = (watch(fieldNames.body) as string[] | undefined) ?? [];
    setValue(fieldNames.body, [...current, ''] as PathValue<TFieldValues, typeof fieldNames.body>, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const removeBodySection = (index: number) => {
    if (bodySections.length <= 1) return;
    setValue(
      fieldNames.body,
      bodySections.filter((_, currentIndex) => currentIndex !== index) as PathValue<TFieldValues, typeof fieldNames.body>,
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const renderTextField = (
    name: Path<TFieldValues>,
    label: string,
    placeholder: string,
    rows: number,
  ) => (
    <Controller
      name={name}
      control={control}
      defaultValue={'' as PathValue<TFieldValues, typeof name>}
      render={({ field }) => (
        <TextField
          {...field}
          label={label}
          placeholder={placeholder}
          multiline
          rows={rows}
          fullWidth
          error={!!getMessageAtPath(errors, name)}
          helperText={getMessageAtPath(errors, name)}
        />
      )}
    />
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {renderTextField(fieldNames.salutation, 'Salutation', PLACEHOLDERS.salutation, 2)}
      {renderTextField(fieldNames.opening, 'Opening', PLACEHOLDERS.opening, 3)}

      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>Body</Typography>
        <Stack spacing={2}>
          {bodySections.map((_, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <Controller
                name={`${fieldNames.body}.${index}` as Path<TFieldValues>}
                control={control}
                defaultValue={'' as PathValue<TFieldValues, Path<TFieldValues>>}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={`Body Section ${index + 1}`}
                    placeholder="Enter a body paragraph..."
                    multiline
                    rows={4}
                    fullWidth
                    error={!!getMessageAtPath(errors, `${fieldNames.body}.${index}`)}
                    helperText={getMessageAtPath(errors, `${fieldNames.body}.${index}`)}
                  />
                )}
              />
              {bodySections.length > 1 && (
                <IconButton
                  aria-label={`Remove body section ${index + 1}`}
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
        <Button startIcon={<AddIcon />} onClick={addBodySection} sx={{ mt: 1 }} size="small" type="button">
          Add Body Section
        </Button>
      </Box>

      {renderTextField(fieldNames.closing, 'Closing', PLACEHOLDERS.closing, 2)}
      {renderTextField(fieldNames.signature, 'Signature', PLACEHOLDERS.signature, 2)}
    </Box>
  );
}
