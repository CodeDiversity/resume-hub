import React, { useMemo, useState } from 'react';
import { Box, Tooltip, Typography, useTheme } from '@mui/material';
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';
import { ScoreFactorBreakdown } from '@/features/jobs/components/ScoreFactorBreakdown';
import type { MatchedKeyword, MissingKeyword } from '@/features/jobs/jobsApi';

interface MatchGaugeProps {
  score: number;
  matched?: MatchedKeyword[];
  missing?: MissingKeyword[];
}

const toWeight = (value: number): number => Math.round(value * 10) / 10;
const toMagnitude = (value: number): number => Math.abs(toWeight(value));

export const MatchGauge: React.FC<MatchGaugeProps> = ({
  score,
  matched = [],
  missing = [],
}) => {
  const theme = useTheme();
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);

  const getColor = (val: number) => {
    if (val >= 80) return theme.palette.success.main;
    if (val >= 50) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getScoreLabel = (val: number): string => {
    if (val >= 80) return "Great Match";
    if (val >= 60) return "Good Match";
    if (val >= 40) return "Fair Match";
    return "Needs Work";
  };

  const positiveWeight = useMemo(
    () => toMagnitude(matched.flatMap((item) => item.scoreFactors ?? []).reduce((sum, factor) => sum + factor.weight, 0)),
    [matched],
  );
  const negativeWeight = useMemo(
    () => toMagnitude(missing.flatMap((item) => item.scoreFactors ?? []).reduce((sum, factor) => sum + factor.weight, 0)),
    [missing],
  );
  const hasFactors = positiveWeight > 0 || negativeWeight > 0;

  const tooltipContent = (
    <Box sx={{ maxWidth: 320, p: 0.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
        {score}% - {getScoreLabel(score)}
      </Typography>
      <Typography variant="body2" sx={{ mb: 0.25 }}>
        +{positiveWeight} from matched keywords
      </Typography>
      <Typography variant="body2" sx={{ mb: 1 }}>
        -{negativeWeight} from missing keywords
      </Typography>
      <ScoreFactorBreakdown matched={matched} missing={missing} />
    </Box>
  );

  return (
    <Tooltip
      title={tooltipContent}
      arrow
      disableInteractive={false}
      slotProps={{
        tooltip: {
          sx: {
            bgcolor: 'background.paper',
            color: 'text.primary',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 6,
            maxWidth: 360,
          },
        },
        arrow: {
          sx: {
            color: 'background.paper',
          },
        },
      }}
      open={hasFactors ? isTooltipOpen : false}
      onOpen={() => setIsTooltipOpen(true)}
      onClose={() => setIsTooltipOpen(false)}
    >
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: hasFactors ? 'help' : 'default' }}
        onClick={() => {
          if (!hasFactors) return;
          setIsTooltipOpen((prev) => !prev);
        }}
      >
        <Gauge
          width={150}
          height={150}
          value={score}
          startAngle={-110}
          endAngle={110}
          sx={{
            [`& .${gaugeClasses.valueText}`]: {
              fontSize: 24,
              fontWeight: 'bold',
              transform: 'translate(0px, 0px)',
            },
            [`& .${gaugeClasses.valueArc}`]: {
              fill: getColor(score),
            },
          }}
          text={({ value }) => `${value}%`}
        />
        <Typography
          variant="subtitle2"
          sx={{ mt: -2, fontWeight: 600, color: getColor(score) }}
        >
          {score}% - {getScoreLabel(score)}
        </Typography>
      </Box>
    </Tooltip>
  );
};
