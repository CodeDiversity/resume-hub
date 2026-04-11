import { useState } from 'react';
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
import { useGetSkillsQuery } from '@/features/skills/skillsApi';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import { useSmartDefaultsContext } from '../SmartDefaultsContext';

/**
 * SkillsCard - Interactive toggle card for Skills section in Quick Setup.
 *
 * Implements:
 * - D-01: Toggle switch (left) + section name + item count (center) + expand chevron (right)
 * - D-04: Skills deselection uses MUI Chip with onDelete prop in a wrap grid
 * - D-07: Toggle OFF sets empty array; toggle ON populates with all items; expand state does NOT affect draft
 * - D-03: Empty sections show collapsed card with "Add [Item]" button and dashed border
 */
export default function SkillsCard() {
  const { data: allSkills = [] } = useGetSkillsQuery();
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const selectedSkillIds = draft.selections?.skillIds ?? [];
  const { isAutoSelected, selectedJobTitle } = useSmartDefaultsContext();

  const hasSkills = allSkills.length > 0;
  // Determine initial toggle state based on whether any skills are selected
  // Note: must be declared before any conditional returns (Rules of Hooks)
  const [toggleOn, setToggleOn] = useState(selectedSkillIds.length > 0);
  const [expanded, setExpanded] = useState(false);

  // If there are no skills at all, show empty dashed card (D-03)
  if (!hasSkills) {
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
        <Button startIcon={<AddIcon />}>Add Skills</Button>
      </Paper>
    );
  }

  const handleToggleChange = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    setToggleOn(checked);
    if (!checked) {
      // D-07: empty when OFF
      actions.setSelectedSkillIds([]);
    } else {
      // D-07: all when ON
      actions.setSelectedSkillIds(allSkills.map((s) => s.id));
    }
  };

  const handleDelete = (skillId: string) => {
    const next = selectedSkillIds.filter((id) => id !== skillId);
    actions.setSelectedSkillIds(next);
  };

  // Get selected skills objects for display
  const selectedSkills = allSkills.filter((s) => selectedSkillIds.includes(s.id));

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
            Skills
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedJobTitle
              ? `${selectedSkillIds.length} of ${allSkills.length} skills match ${selectedJobTitle}`
              : `${selectedSkillIds.length} selected`}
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
            {selectedSkills.map((skill) => (
              <Chip
                key={skill.id}
                label={skill.name}
                onDelete={() => handleDelete(skill.id)}
                sx={{
                  bgcolor: isAutoSelected('skill', skill.id)
                    ? (theme) => alpha(theme.palette.primary.main, 0.12)
                    : undefined,
                }}
                title={isAutoSelected('skill', skill.id) ? 'Auto-selected based on job keywords — click X to remove' : undefined}
              />
            ))}
          </Stack>
        </Paper>
      )}
    </>
  );
}
