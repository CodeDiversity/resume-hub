import { useRef } from 'react';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';

import WorkHistorySelector from '@/features/resumes/components/WorkHistorySelector';
import type { ResumeSectionNode } from '@/features/resumes/components/build-resume/types';
import type { WorkHistoryWithBullets } from '@/services/workHistory';

interface OrganizeSectionsStepProps {
  sections: ResumeSectionNode[];
  selectedWorkHistoryBulletIds: string[];
  onSectionsChange: (sections: ResumeSectionNode[]) => void;
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  workHistory?: WorkHistoryWithBullets[];
}

const isWorkHistorySection = (section: ResumeSectionNode) =>
  section.type === 'work-history' || section.title === 'Work History';

const withReindexedOrder = (sections: ResumeSectionNode[]) =>
  sections.map((section, index) => ({ ...section, order: index }));

const withWorkHistoryBullets = (sections: ResumeSectionNode[], bulletIds: string[]) => {
  return sections.map((section) => {
    if (!isWorkHistorySection(section)) {
      return section;
    }
    if (section.visible === false) {
      return { ...section, bulletIds: [] };
    }
    return { ...section, bulletIds: [...bulletIds] };
  });
};

export default function OrganizeSectionsStep({
  sections,
  selectedWorkHistoryBulletIds,
  onSectionsChange,
  onSelectedWorkHistoryBulletIdsChange,
  workHistory = [],
}: OrganizeSectionsStepProps) {
  // Keep a ref to the latest sections to avoid stale closure in handleWorkHistorySelectionChange
  const sectionsRef = useRef(sections);
  sectionsRef.current = sections;

  const visibleSectionCount = sections.filter((section) => section.visible !== false).length;

  const emitSections = (nextSections: ResumeSectionNode[]) => {
    onSectionsChange(withReindexedOrder(nextSections));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) {
      return;
    }
    const nextSections = [...sections];
    const [moved] = nextSections.splice(index, 1);
    if (!moved) {
      return;
    }
    nextSections.splice(targetIndex, 0, moved);
    emitSections(withWorkHistoryBullets(nextSections, selectedWorkHistoryBulletIds));
  };

  const handleToggleVisibility = (index: number) => {
    const section = sections[index];
    if (!section) {
      return;
    }
    const nextVisible = section.visible === false;
    const nextSections = sections.map((item, currentIndex) => {
      if (currentIndex !== index) {
        return item;
      }
      const nextBulletIds = isWorkHistorySection(item) && !nextVisible ? [] : item.bulletIds;
      return {
        ...item,
        visible: nextVisible,
        bulletIds: nextBulletIds,
      };
    });

    if (isWorkHistorySection(section) && !nextVisible) {
      onSelectedWorkHistoryBulletIdsChange([]);
    }

    emitSections(withWorkHistoryBullets(nextSections, selectedWorkHistoryBulletIds));
  };

  const handleWorkHistorySelectionChange = (ids: string[]) => {
    onSelectedWorkHistoryBulletIdsChange(ids);
    // Use ref to avoid stale closure - sections may not have updated from previous setState
    emitSections(withWorkHistoryBullets(sectionsRef.current, ids));
  };

  const workHistorySection = sections.find(isWorkHistorySection);
  const workHistoryVisible = workHistorySection?.visible !== false;

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 1 }}>
        Organize Sections
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Reorder sections and control visibility before moving to review and export.
      </Typography>
      <Alert severity="info" sx={{ mb: 2 }}>
        {visibleSectionCount} visible sections. Hidden sections are excluded from export until you re-enable them.
      </Alert>

      <Stack spacing={1.5} sx={{ mb: 2 }}>
        {sections.map((section, index) => {
          const visible = section.visible !== false;
          const label = visible ? `Hide ${section.title} section` : `Show ${section.title} section`;
          return (
            <Paper
              key={`${section.type ?? section.title}-${index}`}
              variant="outlined"
              sx={(theme) => ({
                p: 1.5,
                borderColor: visible
                  ? theme.palette.semantic?.action?.selected ?? theme.palette.divider
                  : theme.palette.divider,
                backgroundColor: visible
                  ? theme.palette.semantic?.surface?.raised ?? theme.palette.background.paper
                  : theme.palette.semantic?.surface?.sunken ?? theme.palette.action.hover,
              })}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Box>
                  <Typography variant="subtitle1" component="p" sx={{ fontWeight: 600 }}>
                    {section.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {visible ? 'Visible' : 'Hidden'}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${section.title} up`}
                  >
                    Up
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === sections.length - 1}
                    aria-label={`Move ${section.title} down`}
                  >
                    Down
                  </Button>
                  <Button size="small" variant="text" onClick={() => handleToggleVisibility(index)} aria-label={label}>
                    {visible ? 'Hide' : 'Show'}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      {workHistorySection && workHistoryVisible && (
        <WorkHistorySelector
          selectedBulletIds={selectedWorkHistoryBulletIds}
          onSelectionChange={handleWorkHistorySelectionChange}
          sectionVisible={workHistoryVisible}
          workHistory={workHistory}
        />
      )}
    </Box>
  );
}
