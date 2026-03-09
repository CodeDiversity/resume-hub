import { Box, IconButton, Tooltip } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const STAGE_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'] as const;

export interface QuickActionButtonsProps {
  stage: string;
  onAdvance: () => void;
  onGoBack: () => void;
}

export function QuickActionButtons({ stage, onAdvance, onGoBack }: QuickActionButtonsProps) {
  const currentIndex = STAGE_ORDER.indexOf(stage as typeof STAGE_ORDER[number]);
  const canAdvance = currentIndex < STAGE_ORDER.length - 1 && stage !== 'GHOSTED';
  const canGoBack = currentIndex > 0;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.5,
        opacity: 0,
        transition: 'opacity 0.2s ease-in-out',
        '.MuiCard-root:hover &': { opacity: 1 },
      }}
    >
      <Tooltip title="Go back">
        <span>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onGoBack();
            }}
            disabled={!canGoBack}
            sx={{ '&.Mui-disabled': { opacity: 0.3 } }}
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Advance">
        <span>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onAdvance();
            }}
            disabled={!canAdvance}
            sx={{ '&.Mui-disabled': { opacity: 0.3 } }}
          >
            <ArrowForwardIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
