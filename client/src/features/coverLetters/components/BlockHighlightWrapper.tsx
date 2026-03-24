import React, { useState } from 'react';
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
  /** Pre-AI template content — for diff display */
  originalContent?: string;
  /** AI-generated draft content — for diff "after" view */
  draftContent?: string;
  /** Fabricated facts flagged by AI for this block */
  fabricatedFacts?: string[];
}

const DiffView = ({ before, after }: { before: string; after: string }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Box
      sx={{
        backgroundColor: 'action.hover',
        borderRadius: 0.5,
        px: 1,
        py: 0.5,
      }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textDecoration: 'line-through', whiteSpace: 'pre-wrap' }}
      >
        {before}
      </Typography>
    </Box>
    <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
      {after}
    </Typography>
  </Box>
);

export const BlockHighlightWrapper: React.FC<BlockHighlightWrapperProps> = ({
  label: _label,
  confidence = 'high',
  isModified,
  children,
  reviewMode = 'banner',
  onAccept,
  onReject,
  onRegenerate,
  isRegenerating = false,
  originalContent,
  draftContent,
  fabricatedFacts,
}) => {
  const [diffExpanded, setDiffExpanded] = useState(false);
  const showPerBlockControls = reviewMode === 'per-block' && isModified;
  const hasFabricatedFacts = fabricatedFacts && fabricatedFacts.length > 0;
  const showDiffToggle = reviewMode === 'per-block' && isModified && originalContent !== undefined;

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
            {/* Row 1: Confidence chip + fabrication chip + Accept/Reject/Regenerate buttons */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1, pt: 1, pr: 1, flexWrap: 'wrap' }}>
              {hasFabricatedFacts && (
                <Chip
                  size="small"
                  color="error"
                  label={`${fabricatedFacts.length} fabricated fact${fabricatedFacts.length > 1 ? 's' : ''}`}
                />
              )}
              <Chip
                size="small"
                label={`Confidence: ${CONFIDENCE_LABELS[confidence]}`}
                color={CONFIDENCE_CHIP_COLORS[confidence]}
              />
              {showDiffToggle && (
                <Button
                  size="small"
                  color="inherit"
                  onClick={() => setDiffExpanded(!diffExpanded)}
                  sx={{ textTransform: 'none' }}
                >
                  {diffExpanded ? 'Hide changes' : 'See changes'}
                </Button>
              )}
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
            {/* Diff view — shown between controls and content */}
            {diffExpanded && originalContent && (
              <Box sx={{ px: 2 }}>
                <DiffView before={originalContent} after={draftContent ?? ''} />
              </Box>
            )}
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