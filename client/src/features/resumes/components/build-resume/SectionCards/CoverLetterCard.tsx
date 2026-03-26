// Wave 0 stub - will be implemented in plan 02
// This file exists to allow SectionCards.test.tsx to import the module

import type { FC } from 'react';

interface CoverLetterCardProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  onModeChange: (mode: 'auto-pilot' | 'manual') => void;
  mode: 'auto-pilot' | 'manual' | null;
}

const CoverLetterCard: FC<CoverLetterCardProps> = () => {
  return null;
};

export default CoverLetterCard;
