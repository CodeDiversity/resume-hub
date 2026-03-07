import React from 'react';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import type { MatchedKeyword, MissingKeyword, ScoreFactor } from '@/features/jobs/jobsApi';

interface ScoreFactorBreakdownProps {
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
}

interface GroupedFactor {
  kind: ScoreFactor['kind'];
  label: string;
  weight: number;
  rationale: string;
}

const KIND_LABELS: Partial<Record<ScoreFactor['kind'], string>> = {
  exact: 'Exact Match',
  expanded: 'Expanded Match',
  phrase_exact: 'Phrase Exact',
  phrase_partial: 'Phrase Partial',
  direct_missing: 'Direct Missing',
  phrase_gap: 'Phrase Gap',
};

const ORDERED_KINDS: ScoreFactor['kind'][] = [
  'exact',
  'expanded',
  'phrase_exact',
  'phrase_partial',
  'direct_missing',
  'phrase_gap',
];

const toMagnitude = (value: number): number => Math.abs(Math.round(value * 10) / 10);

const groupFactors = (factors: ScoreFactor[]): GroupedFactor[] => {
  const groups = new Map<ScoreFactor['kind'], GroupedFactor>();

  for (const factor of factors) {
    const existing = groups.get(factor.kind);
    if (existing) {
      existing.weight = toMagnitude(existing.weight + factor.weight);
      continue;
    }

    groups.set(factor.kind, {
      kind: factor.kind,
      label: factor.label || KIND_LABELS[factor.kind] || factor.kind.replaceAll('_', ' '),
      weight: toMagnitude(factor.weight),
      rationale: factor.rationale,
    });
  }

  const ordered = ORDERED_KINDS
    .map((kind) => groups.get(kind))
    .filter((factor): factor is GroupedFactor => Boolean(factor));
  const orderedSet = new Set(ORDERED_KINDS);
  const extras = [...groups.values()].filter((factor) => !orderedSet.has(factor.kind));

  return [...ordered, ...extras];
};

const renderFactorRows = (
  title: string,
  factors: GroupedFactor[],
  color: 'success' | 'error',
  sign: '+' | '-',
) => {
  if (factors.length === 0) return null;

  const maxWeight = Math.max(...factors.map((factor) => factor.weight), 1);

  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      <Stack spacing={1}>
        {factors.map((factor) => (
          <Box key={factor.kind}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2">{factor.label}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {sign}
                {factor.weight}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={(factor.weight / maxWeight) * 100}
              color={color}
            />
            <Typography variant="caption" color="text.secondary">
              {factor.rationale}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export const ScoreFactorBreakdown: React.FC<ScoreFactorBreakdownProps> = ({
  matched,
  missing,
}) => {
  const positiveFactors = groupFactors(matched.flatMap((item) => item.scoreFactors ?? []));
  const negativeFactors = groupFactors(missing.flatMap((item) => item.scoreFactors ?? []));

  if (!positiveFactors.length && !negativeFactors.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No factors available.
      </Typography>
    );
  }

  return (
    <Box>
      {renderFactorRows('Positive factors', positiveFactors, 'success', '+')}
      {renderFactorRows('Negative factors', negativeFactors, 'error', '-')}
    </Box>
  );
};
