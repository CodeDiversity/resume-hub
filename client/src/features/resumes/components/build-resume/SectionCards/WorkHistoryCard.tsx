// Wave 0 stub - will be implemented in plan 02
// This file exists to allow SectionCards.test.tsx to import the module

import type { FC } from 'react';

interface WorkHistoryCardProps {
  selectedBulletIds: string[];
  onToggle: (enabled: boolean) => void;
  onExpand: () => void;
  expanded: boolean;
  disabled: boolean;
}

const WorkHistoryCard: FC<WorkHistoryCardProps> = () => {
  return null;
};

export default WorkHistoryCard;
