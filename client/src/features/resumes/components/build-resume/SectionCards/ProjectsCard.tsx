import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Switch,
  IconButton,
  Chip,
  Stack,
  Button,
  alpha,
} from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import AddIcon from '@mui/icons-material/Add';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import { getProjects, type Project } from '@/services/projects';
import { useSmartDefaultsContext } from '../SmartDefaultsContext';

/**
 * ProjectsCard - Interactive toggle card for Projects section in Quick Setup.
 *
 * Implements:
 * - D-01: Toggle switch (left) + section name + item count (center) + expand chevron (right)
 * - D-06: Projects deselection uses Chip grid with X (mirrors skills pattern)
 * - D-07: Toggle OFF sets empty array; toggle ON populates with all items; expand state does NOT affect draft
 * - D-03: Empty sections show collapsed card with "Add [Item]" button and dashed border
 */
export default function ProjectsCard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const selectedProjectIds = draft.selections?.projectIds ?? [];
  const { isAutoSelected, selectedJobTitle } = useSmartDefaultsContext();

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => setProjects([]));
  }, []);

  const hasProjects = projects.length > 0;

  // Determine initial toggle state based on whether any projects are selected
  // Note: must be declared before any conditional returns (Rules of Hooks)
  const [toggleOn, setToggleOn] = useState(selectedProjectIds.length > 0);
  const [expanded, setExpanded] = useState(false);

  // If there are no projects at all, show empty dashed card (D-03)
  if (!hasProjects) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderStyle: 'dashed',
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.32),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Button startIcon={<AddIcon />}>Add Projects</Button>
      </Paper>
    );
  }

  const handleToggleChange = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    setToggleOn(checked);
    if (!checked) {
      // D-07: empty when OFF
      actions.setSelectedProjectIds([]);
    } else {
      // D-07: all when ON
      actions.setSelectedProjectIds(projects.map((p) => p.id));
    }
  };

  const handleDelete = (projectId: string) => {
    const next = selectedProjectIds.filter((id) => id !== projectId);
    actions.setSelectedProjectIds(next);
  };

  // Get selected projects objects for display
  const selectedProjects = projects.filter((p) => selectedProjectIds.includes(p.id));

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.16),
        }}
      >
        <Switch
          checked={toggleOn}
          onChange={handleToggleChange}
        />
        <Box sx={{ flex: 1, mx: 2 }}>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            Projects
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedJobTitle
              ? `${selectedProjectIds.length} of ${projects.length} projects match ${selectedJobTitle}`
              : `${selectedProjectIds.length} selected`}
          </Typography>
        </Box>
        <IconButton
          onClick={() => setExpanded(toggleOn ? !expanded : false)}
          disabled={!toggleOn}
        >
          <ExpandMoreRoundedIcon
            sx={{ transform: expanded ? 'rotate(180deg)' : 'none' }}
          />
        </IconButton>
      </Paper>

      {expanded && toggleOn && (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderColor: (theme) => alpha(theme.palette.primary.main, 0.08),
          }}
        >
          <Stack
            direction="row"
            flexWrap="wrap"
            gap={1}
            useFlexGap
          >
            {selectedProjects.map((project) => (
              <Chip
                key={project.id}
                label={project.name}
                onDelete={() => handleDelete(project.id)}
                sx={{
                  bgcolor: isAutoSelected('project', project.id)
                    ? (theme) => alpha(theme.palette.primary.main, 0.12)
                    : undefined,
                }}
                title={isAutoSelected('project', project.id) ? 'Auto-selected based on job keywords — click X to remove' : undefined}
              />
            ))}
          </Stack>
        </Paper>
      )}
    </>
  );
}
