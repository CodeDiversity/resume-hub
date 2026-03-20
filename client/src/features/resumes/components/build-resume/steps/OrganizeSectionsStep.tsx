import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';

import type { ResumeSectionNode } from '@/features/resumes/components/build-resume/types';

interface OrganizeSectionsStepProps {
  sections: ResumeSectionNode[];
  onSectionsChange: (sections: ResumeSectionNode[]) => void;
}

const withReindexedOrder = (sections: ResumeSectionNode[]) =>
  sections.map((section, index) => ({ ...section, order: index }));

export default function OrganizeSectionsStep({
  sections,
  onSectionsChange,
}: OrganizeSectionsStepProps) {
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
    emitSections(nextSections);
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
      return {
        ...item,
        visible: nextVisible,
      };
    });

    emitSections(nextSections);
  };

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

      <Stack spacing={1.5}>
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
    </Box>
  );
}
