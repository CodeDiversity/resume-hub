import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Switch,
  RadioGroup,
  Radio,
  FormControlLabel,
  alpha,
} from '@mui/material';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';

/**
 * CoverLetterCard - Interactive toggle card for Cover Letter section in Quick Setup.
 *
 * Implements:
 * - D-02: Cover Letter card has on/off toggle revealing Auto-Pilot/Manual radio buttons inline
 * - D-07: Toggle OFF sets enabled=false; toggle ON sets enabled=true
 */
export default function CoverLetterCard() {
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const coverLetterDraft = draft.coverLetter;

  // Determine initial state from draft
  const [coverLetterOn, setCoverLetterOn] = useState(coverLetterDraft?.enabled ?? false);
  const [coverLetterMode, setCoverLetterMode] = useState<'autopilot' | 'manual'>('autopilot');

  const handleToggleChange = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    setCoverLetterOn(checked);
    actions.updateCoverLetterDraft({ enabled: checked });
  };

  const handleModeChange = (_: React.ChangeEvent<HTMLInputElement>, value: string) => {
    const mode = value as 'autopilot' | 'manual';
    setCoverLetterMode(mode);
    // D-02: Both Auto-Pilot and Manual set enabled=true
    actions.updateCoverLetterDraft({ enabled: true });
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderColor: (theme) => alpha(theme.palette.primary.main, 0.16),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Switch
          checked={coverLetterOn}
          onChange={handleToggleChange}
        />
        <Typography sx={{ flex: 1, fontWeight: 500 }}>
          Cover Letter
        </Typography>
      </Box>

      {coverLetterOn && (
        <RadioGroup
          row
          value={coverLetterMode}
          onChange={handleModeChange}
          sx={{ mt: 1.5, pl: 1 }}
        >
          <FormControlLabel
            value="autopilot"
            control={<Radio />}
            label={
              <Box>
                <Typography variant="body2">Auto-Pilot</Typography>
                <Typography variant="caption" color="text.secondary">
                  Generate with AI
                </Typography>
              </Box>
            }
          />
          <FormControlLabel
            value="manual"
            control={<Radio />}
            label={
              <Box>
                <Typography variant="body2">Manual</Typography>
                <Typography variant="caption" color="text.secondary">
                  Write yourself
                </Typography>
              </Box>
            }
          />
        </RadioGroup>
      )}
    </Paper>
  );
}
