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

import { BlockHighlightWrapper } from './BlockHighlightWrapper';
import { FabricationSummaryPanel } from './FabricationSummaryPanel';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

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
  /** When true, wrap each block with BlockHighlightWrapper to show AI-modified highlighting */
  showReviewBanner?: boolean;
  /** Overall confidence level from AI generation, passed to each block's dot indicator */
  overallConfidence?: 'high' | 'medium' | 'low' | null;
  /** Per-block confidence levels, passed to each BlockHighlightWrapper */
  perBlockConfidence?: Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', 'high' | 'medium' | 'low'> | null;
  /** Review mode: 'banner' (Accept All) or 'per-block' (individual Accept/Reject/Regenerate) */
  reviewMode?: 'banner' | 'per-block';
  /** Callback when user accepts a single block - receives blockName and content to apply */
  onAcceptBlock?: (blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature', content: string) => void;
  /** Callback when user rejects a single block - receives blockName to revert */
  onRejectBlock?: (blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => void;
  /** Callback when user requests regeneration of a single block */
  onRegenerateBlock?: (blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => void;
  /** Which block is currently regenerating (for showing loading state) */
  isRegeneratingBlock?: 'salutation' | 'opening' | 'body' | 'closing' | 'signature' | null;
  /** The generated draft content for passing to onAcceptBlock */
  generatedDraft?: CoverLetterContent;
  /** Original template content per block — for diff display */
  originalContentPerBlock?: Partial<Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', string>>;
  /** Fabricated facts per block — from AI response */
  fabricatedFactsPerBlock?: Partial<Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', string[]>>;
  /** AI-generated draft content per block — for diff "after" view */
  draftContentPerBlock?: Partial<Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', string>>;
}

function getMessageAtPath(source: unknown, path: string): string | undefined {
  const value = path.split('.').reduce<unknown>((current, key) => {
    if (current === null || current === undefined) {
      return undefined;
    }

    if (Array.isArray(current)) {
      return current[Number(key)];
    }

    if (typeof current === 'object') {
      return (current as Record<string, unknown>)[key];
    }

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
  showReviewBanner = false,
  overallConfidence = null,
  perBlockConfidence = null,
  reviewMode = 'banner',
  onAcceptBlock,
  onRejectBlock,
  onRegenerateBlock,
  isRegeneratingBlock = null,
  generatedDraft,
  originalContentPerBlock,
  fabricatedFactsPerBlock,
  draftContentPerBlock,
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
    const current = (watch(fieldNames.body) as string[] | undefined) ?? [];

    if (current.length > 1) {
      setValue(
        fieldNames.body,
        current.filter((_, currentIndex) => currentIndex !== index) as PathValue<TFieldValues, typeof fieldNames.body>,
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {reviewMode === 'per-block' && fabricatedFactsPerBlock && (
        <FabricationSummaryPanel fabricatedFactsByBlock={fabricatedFactsPerBlock} />
      )}
      <Controller
        name={fieldNames.salutation}
        control={control}
        defaultValue={'' as PathValue<TFieldValues, typeof fieldNames.salutation>}
        render={({ field }) => (
          <BlockHighlightWrapper
            label="Salutation"
            isModified={showReviewBanner}
            confidence={perBlockConfidence?.salutation ?? overallConfidence ?? undefined}
            reviewMode={reviewMode}
            onAccept={() => onAcceptBlock?.('salutation', generatedDraft?.salutation ?? '')}
            onReject={() => onRejectBlock?.('salutation')}
            onRegenerate={() => onRegenerateBlock?.('salutation')}
            isRegenerating={isRegeneratingBlock === 'salutation'}
            originalContent={originalContentPerBlock?.salutation}
            fabricatedFacts={fabricatedFactsPerBlock?.salutation}
            draftContent={draftContentPerBlock?.salutation}
          >
            <TextField
              {...field}
              label="Salutation"
              placeholder={PLACEHOLDERS.salutation}
              multiline
              rows={2}
              fullWidth
              error={!!getMessageAtPath(errors, fieldNames.salutation)}
              helperText={getMessageAtPath(errors, fieldNames.salutation)}
            />
          </BlockHighlightWrapper>
        )}
      />

      <Controller
        name={fieldNames.opening}
        control={control}
        defaultValue={'' as PathValue<TFieldValues, typeof fieldNames.opening>}
        render={({ field }) => (
          <BlockHighlightWrapper
            label="Opening"
            isModified={showReviewBanner}
            confidence={perBlockConfidence?.opening ?? overallConfidence ?? undefined}
            reviewMode={reviewMode}
            onAccept={() => onAcceptBlock?.('opening', generatedDraft?.opening ?? '')}
            onReject={() => onRejectBlock?.('opening')}
            onRegenerate={() => onRegenerateBlock?.('opening')}
            isRegenerating={isRegeneratingBlock === 'opening'}
            originalContent={originalContentPerBlock?.opening}
            fabricatedFacts={fabricatedFactsPerBlock?.opening}
            draftContent={draftContentPerBlock?.opening}
          >
            <TextField
              {...field}
              label="Opening"
              placeholder={PLACEHOLDERS.opening}
              multiline
              rows={3}
              fullWidth
              error={!!getMessageAtPath(errors, fieldNames.opening)}
              helperText={getMessageAtPath(errors, fieldNames.opening)}
            />
          </BlockHighlightWrapper>
        )}
      />

      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Body
        </Typography>
        <Stack spacing={2}>
          {bodySections.map((_, index) => (
            <BlockHighlightWrapper
              key={index}
              label={`Body Section ${index + 1}`}
              isModified={showReviewBanner}
              confidence={perBlockConfidence?.body ?? overallConfidence ?? undefined}
              reviewMode={reviewMode}
              onAccept={() => onAcceptBlock?.('body', generatedDraft?.body?.[index] ?? '')}
              onReject={() => onRejectBlock?.('body')}
              onRegenerate={() => onRegenerateBlock?.('body')}
              isRegenerating={isRegeneratingBlock === 'body'}
              originalContent={originalContentPerBlock?.body}
              fabricatedFacts={fabricatedFactsPerBlock?.body}
              draftContent={draftContentPerBlock?.body}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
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
            </BlockHighlightWrapper>
          ))}
        </Stack>
        <Button startIcon={<AddIcon />} onClick={addBodySection} sx={{ mt: 1 }} size="small" type="button">
          Add Body Section
        </Button>
      </Box>

      <Controller
        name={fieldNames.closing}
        control={control}
        defaultValue={'' as PathValue<TFieldValues, typeof fieldNames.closing>}
        render={({ field }) => (
          <BlockHighlightWrapper
            label="Closing"
            isModified={showReviewBanner}
            confidence={perBlockConfidence?.closing ?? overallConfidence ?? undefined}
            reviewMode={reviewMode}
            onAccept={() => onAcceptBlock?.('closing', generatedDraft?.closing ?? '')}
            onReject={() => onRejectBlock?.('closing')}
            onRegenerate={() => onRegenerateBlock?.('closing')}
            isRegenerating={isRegeneratingBlock === 'closing'}
            originalContent={originalContentPerBlock?.closing}
            fabricatedFacts={fabricatedFactsPerBlock?.closing}
            draftContent={draftContentPerBlock?.closing}
          >
            <TextField
              {...field}
              label="Closing"
              placeholder={PLACEHOLDERS.closing}
              multiline
              rows={2}
              fullWidth
              error={!!getMessageAtPath(errors, fieldNames.closing)}
              helperText={getMessageAtPath(errors, fieldNames.closing)}
            />
          </BlockHighlightWrapper>
        )}
      />

      <Controller
        name={fieldNames.signature}
        control={control}
        defaultValue={'' as PathValue<TFieldValues, typeof fieldNames.signature>}
        render={({ field }) => (
          <BlockHighlightWrapper
            label="Signature"
            isModified={showReviewBanner}
            confidence={perBlockConfidence?.signature ?? overallConfidence ?? undefined}
            reviewMode={reviewMode}
            onAccept={() => onAcceptBlock?.('signature', generatedDraft?.signature ?? '')}
            onReject={() => onRejectBlock?.('signature')}
            onRegenerate={() => onRegenerateBlock?.('signature')}
            isRegenerating={isRegeneratingBlock === 'signature'}
            originalContent={originalContentPerBlock?.signature}
            fabricatedFacts={fabricatedFactsPerBlock?.signature}
            draftContent={draftContentPerBlock?.signature}
          >
            <TextField
              {...field}
              label="Signature"
              placeholder={PLACEHOLDERS.signature}
              multiline
              rows={2}
              fullWidth
              error={!!getMessageAtPath(errors, fieldNames.signature)}
              helperText={getMessageAtPath(errors, fieldNames.signature)}
            />
          </BlockHighlightWrapper>
        )}
      />
    </Box>
  );
}
