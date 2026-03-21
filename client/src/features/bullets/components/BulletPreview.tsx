import { Box, Paper, Typography } from '@mui/material';

interface BulletPreviewProps {
  action: string;
  result: string;
  metrics: string;
}

export function BulletPreview({ action, result, metrics }: BulletPreviewProps) {
  // Construct preview text
  let previewText = action.trim();
  if (result.trim()) {
    previewText += result.trim().startsWith(',')
      ? ` ${result.trim()}`
      : `, resulting in ${result.trim()}`;
  }
  if (metrics.trim()) {
    previewText += metrics.trim().startsWith('(')
      ? ` ${metrics.trim()}`
      : ` (${metrics.trim()})`;
  }

  return (
    <Paper
      sx={{
        p: 3,
        height: '100%',
        bgcolor: '#f5f5f5',
      }}
    >
      <Typography variant="h6" gutterBottom color="primary">
        Live Preview
      </Typography>

      <Box
        sx={{
          p: 2,
          bgcolor: 'white',
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          minHeight: 100,
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontFamily: 'monospace',
            fontSize: '1rem',
            lineHeight: 1.6,
          }}
        >
          {previewText || (
            <Typography component="span" color="text.secondary" fontStyle="italic">
              Your bullet will appear here as you type...
            </Typography>
          )}
        </Typography>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Tips: Use strong action verbs (led, built, implemented, improved) and
          quantify your results with numbers whenever possible.
        </Typography>
      </Box>
    </Paper>
  );
}
