import React from 'react';
import { Box, Button, Chip, CircularProgress, IconButton, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CONFIDENCE_COLORS, CONFIDENCE_LABELS, CONFIDENCE_CHIP_COLORS } from '../theme/tokens';

export interface BlockHighlightWrapperProps {
  label: string;
  confidence?: 'high' | 'medium' | 'low';
  isModified: boolean;
  children: React.ReactNode;
  /** Review mode: 'banner' (Accept All) or 'per-block' (individual Accept/Reject/Regenerate) */
  reviewMode?: 'banner' | 'per-block';
  /** Callback when user accepts this block */
  onAccept?: () => void;
  /** Callback when user rejects this block */
  onReject?: () => void;
  /** Callback when user requests regeneration of this block */
  onRegenerate?: () => void;
  /** Whether this block is currently regenerating */
  isRegenerating?: boolean;
}

export const BlockHighlightWrapper: React.FC<BlockHighlightWrapperProps> = ({
  label,
  confidence = 'high',
  isModified,
  children,
  reviewMode = 'banner',
  onAccept,
  onReject,
  onRegenerate,
  isRegenerating = false,
}) => {
  const showPerBlockControls = reviewMode === 'per-block' && isModified;

  return (
    <Box sx={{ position: 'relative' }}>
      <Box
        sx={{
          position: 'absolute',
          top: -8,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          zIndex: 1,
        }}
      >
        {isModified && !showPerBlockControls && (
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: CONFIDENCE_COLORS[confidence],
            }}
          />
        )}
      </Box>
      <Box
        sx={{
          backgroundColor: isModified ? 'action.hover' : 'background.paper',
          borderRadius: 1,
          transition: 'background-color 0.2s',
        }}
      >
        {showPerBlockControls ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {/* Row 1: Confidence chip + Accept/Reject/Regenerate buttons */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1, pt: 1, pr: 1 }}>
              <Chip
                size="small"
                label={`Confidence: ${CONFIDENCE_LABELS[confidence]}`}
                color={CONFIDENCE_CHIP_COLORS[confidence]}
              />
              <Button
                size="small"
                variant="contained"
                color="primary"
                startIcon={<CheckIcon />}
                onClick={onAccept}
              >
                Accept
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<CloseIcon />}
                onClick={onReject}
              >
                Reject
              </Button>
              <IconButton
                size="small"
                onClick={onRegenerate}
                disabled={isRegenerating}
                title="Regenerate this block"
                sx={{ p: 1 }}
              >
                {isRegenerating ? (
                  <CircularProgress size={16} />
                ) : (
                  <RefreshIcon fontSize="small" />
                )}
              </IconButton>
            </Box>
            {/* Row 2: The actual content */}
            {children}
          </Box>
        ) : (
          children
        )}
      </Box>
    </Box>
  );
};