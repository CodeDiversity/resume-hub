import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';

interface MatchGaugeProps {
  score: number;
}

export const MatchGauge: React.FC<MatchGaugeProps> = ({ score }) => {
  const theme = useTheme();

  const getColor = (val: number) => {
    if (val >= 80) return theme.palette.success.main;
    if (val >= 50) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
      <Typography variant="subtitle2" color="text.secondary" sx={{ mt: -2 }}>
        Match Score
      </Typography>
    </Box>
  );
};
