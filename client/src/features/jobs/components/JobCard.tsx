import { useNavigate } from 'react-router-dom';
import { Box, Typography, Chip, IconButton, Card, CardContent, CardActions, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import TuneIcon from '@mui/icons-material/Tune';
import type { Job } from '@/services/jobs';

interface JobCardProps {
  job: Job;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
}

const remoteStatusColors: Record<string, 'success' | 'warning' | 'default'> = {
  REMOTE: 'success',
  HYBRID: 'warning',
  ONSITE: 'default',
};

export default function JobCard({ job, onEdit, onDelete, onView }: JobCardProps) {
  const navigate = useNavigate();
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 600, fontSize: '1rem', lineHeight: 1.3 }}>
              {job.title}
            </Typography>
            <Typography variant="body1" color="primary" sx={{ fontWeight: 500 }}>
              {job.company}
            </Typography>
          </Box>
          {job.remoteStatus && (
            <Chip
              label={job.remoteStatus}
              size="small"
              color={remoteStatusColors[job.remoteStatus] || 'default'}
              sx={{ ml: 1, fontSize: '0.7rem' }}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1.5 }}>
          {job.location && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOnIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {job.location}
              </Typography>
            </Box>
          )}
          {job.dateFound && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <WorkIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                Found: {formatDate(job.dateFound)}
              </Typography>
            </Box>
          )}
        </Box>

        {job.jobDescription && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {job.jobDescription}
          </Typography>
        )}

        {job.keywords && job.keywords.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
            {job.keywords.slice(0, 5).map((keyword, index) => (
              <Chip
                key={index}
                label={keyword.text}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            ))}
            {job.keywords.length > 5 && (
              <Chip
                label={`+${job.keywords.length - 5} more`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem', fontStyle: 'italic' }}
              />
            )}
          </Box>
        )}
      </CardContent>

      <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
        {job.keywords && job.keywords.length > 0 && (
          <Button
            size="small"
            startIcon={<TuneIcon />}
            onClick={() => navigate(`/resumes/build?job=${job.id}`)}
            sx={{ mr: 'auto', fontSize: '0.75rem' }}
          >
            Tailor Resume
          </Button>
        )}
        {job.jobUrl && (
          <IconButton
            size="small"
            onClick={() => window.open(job.jobUrl, '_blank')}
            color="primary"
            title="Open job posting"
          >
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        )}
        <IconButton size="small" onClick={() => onView(job.id)} title="View details">
          <Typography variant="caption" color="primary">
            View
          </Typography>
        </IconButton>
        <IconButton size="small" onClick={() => onEdit(job)}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => onDelete(job.id)} color="error">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
}
