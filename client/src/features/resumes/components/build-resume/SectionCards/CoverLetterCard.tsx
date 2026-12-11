import {
  Box,
  Typography,
  Paper,
  Switch,
  alpha,
} from '@mui/material';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';

/**
 * CoverLetterCard - Interactive toggle card for Cover Letter section in Quick Setup.
 *
 * Implements:
 * Enables or disables the optional manual cover-letter step.
 */
export default function CoverLetterCard() {
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const coverLetterDraft = draft.coverLetter;

  const handleToggleChange = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    actions.updateCoverLetterDraft({ enabled: checked });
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
          checked={coverLetterDraft?.enabled ?? false}
          onChange={handleToggleChange}
        />
        <Typography sx={{ flex: 1, fontWeight: 500 }}>
          Cover Letter
        </Typography>
      </Box>

    </Paper>
  );
}
