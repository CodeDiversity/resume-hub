import { Box, Typography } from '@mui/material';
import ProjectCard from '@/features/projects/ProjectCard';
import type { Project } from '@/services/projects';

interface ProjectListProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

export default function ProjectList({
  projects: projectsProp,
  onEdit,
  onDelete,
}: ProjectListProps) {
  const projects = Array.isArray(projectsProp) ? projectsProp : [];

  if (projects.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 4,
          color: 'text.secondary',
        }}
      >
        <Typography variant="body1">
          No projects yet. Click "Add Project" to get started.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </Box>
  );
}
