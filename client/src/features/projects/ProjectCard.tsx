import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Collapse,
  Link,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { Project } from '../../services/projects';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return 'Present';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function formatDateRange(startDate: string, endDate: string | null): string {
  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  return (
    <Card
      sx={{
        boxShadow: 2,
        borderRadius: 2,
        mb: 2,
      }}
    >
      <CardContent sx={{ pb: expanded ? 1 : '16px !important' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1} onClick={handleExpandClick} sx={{ cursor: 'pointer' }}>
            <Typography variant="h6" component="div">
              {project.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateRange(project.startDate, project.endDate)}
            </Typography>
            {project.url && (
              <Link
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mt: 1,
                  textDecoration: 'none',
                }}
              >
                <OpenInNewIcon sx={{ fontSize: 14, mr: 0.5 }} />
                <Typography variant="body2" color="primary">
                  View Project
                </Typography>
              </Link>
            )}
          </Box>
          <Box>
            <IconButton onClick={() => onEdit(project)} size="small">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={() => onDelete(project.id)} size="small" color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={handleExpandClick} size="small">
              <ExpandMoreIcon
                sx={{
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 200ms',
                }}
              />
            </IconButton>
          </Box>
        </Box>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Box mt={2}>
            {project.description && (
              <Typography variant="body2" sx={{ mb: 2 }}>
                {project.description}
              </Typography>
            )}
            {project.highlights && project.highlights.length > 0 && (
              <Box component="ul" sx={{ mb: 2, pl: 2, mt: 0 }}>
                {project.highlights.map((highlight, index) => (
                  <Typography component="li" variant="body2" key={index}>
                    {highlight}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
