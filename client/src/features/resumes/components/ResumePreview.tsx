import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Job } from '../../../services/jobs';
import type { Bullet } from '../../../services/bullets';

interface ResumePreviewProps {
  open: boolean;
  onClose: () => void;
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
}

export default function ResumePreview({
  open,
  onClose,
  name,
  job,
  bullets,
  sections,
}: ResumePreviewProps) {
  const bulletMap = new Map(bullets.map((b) => [b.id, b]));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '80vh' },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Resume Preview</Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            maxWidth: 800,
            mx: 'auto',
            bgcolor: 'white',
            color: 'black',
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              {name || 'Your Name'}
            </Typography>
            <Typography variant="body2">
              your.email@example.com | (555) 123-4567 | Location, City
            </Typography>
            {job && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Target: {job.title} at {job.company}
              </Typography>
            )}
          </Box>

          {/* Sections */}
          {sections
            .filter((section) => section.visible !== false)
            .map((section, index) => {
            const sectionBullets = section.bulletIds
              .map((id) => bulletMap.get(id))
              .filter(Boolean) as Bullet[];

            if (sectionBullets.length === 0) return null;

            return (
              <Box key={index} sx={{ mb: 3 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    borderBottom: '2px solid #333',
                    pb: 0.5,
                    mb: 1.5,
                  }}
                >
                  {section.title}
                </Typography>
                <List dense disablePadding>
                  {sectionBullets.map((bullet) => (
                    <ListItem key={bullet.id} disablePadding sx={{ mb: 1 }}>
                      <ListItemText
                        primary={`• ${bullet.text}`}
                        primaryTypographyProps={{
                          variant: 'body2',
                          sx: { whiteSpace: 'pre-wrap' },
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            );
          })}

          {bullets.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                Select bullets to preview your resume
              </Typography>
            </Box>
          )}
        </Paper>
      </DialogContent>
    </Dialog>
  );
}
