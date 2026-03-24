import React from 'react';
import { Alert, AlertTitle, Box, Button, Chip, Stack, Typography } from '@mui/material';
import {
  AutoFixHigh as AiIcon,
  Check as AcceptIcon,
  Edit as EditIcon,
  Delete as DiscardIcon,
} from '@mui/icons-material';
import { CONFIDENCE_LABELS, CONFIDENCE_CHIP_COLORS } from '../theme/tokens';

export interface CoverLetterReviewBannerProps {
  confidence: 'high' | 'medium' | 'low';
  onAcceptAll: () => void;
  onEdit: () => void;
  onDiscard: () => void;
  /** Per-block confidence for low-confidence gate. Accept All disabled if any value is 'low'. */
  perBlockConfidence?: Record<string, 'high' | 'medium' | 'low'> | null;
  /** When true, Accept All is disabled even if no low-confidence blocks */
  hasError?: boolean;
}

export const CoverLetterReviewBanner: React.FC<CoverLetterReviewBannerProps> = ({
  confidence,
  onAcceptAll,
  onEdit,
  onDiscard,
  perBlockConfidence,
  hasError,
}) => {
  const hasLowConfidenceBlock = Object.values(perBlockConfidence ?? {}).some(
    (c) => c === 'low',
  );

  return (
    <Alert
      severity="info"
      icon={<AiIcon color="primary" />}
      action={
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={`Confidence: ${CONFIDENCE_LABELS[confidence]}`}
            color={CONFIDENCE_CHIP_COLORS[confidence]}
            size="small"
          />
          <Button
            size="small"
            variant="contained"
            color="primary"
            startIcon={<AcceptIcon />}
            onClick={onAcceptAll}
            disabled={hasLowConfidenceBlock || hasError}
            title={hasLowConfidenceBlock || hasError ? 'Accept All is blocked until errors are resolved or low-confidence blocks are reviewed individually' : undefined}
          >
            Accept All
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="text"
            color="inherit"
            startIcon={<DiscardIcon />}
            onClick={onDiscard}
          >
            Discard
          </Button>
        </Stack>
      }
      sx={{ mb: 2 }}
    >
      <AlertTitle>Review Draft</AlertTitle>
      AI has generated a draft based on your template and job details. Review the highlighted blocks below.
    </Alert>
  );
};