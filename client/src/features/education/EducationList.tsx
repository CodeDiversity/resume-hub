import { Box, Typography } from '@mui/material';
import EducationCard from '@/features/education/EducationCard';
import type { Education } from '@/services/education';

interface EducationListProps {
  education: Education[];
  onEdit: (education: Education) => void;
  onDelete: (id: string) => void;
}

export default function EducationList({
  education: educationProp,
  onEdit,
  onDelete,
}: EducationListProps) {
  const education = Array.isArray(educationProp) ? educationProp : [];

  if (education.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 4,
          color: 'text.secondary',
        }}
      >
        <Typography variant="body1">
          No education entries yet. Click "Add Education" to get started.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {education.map((edu) => (
        <EducationCard
          key={edu.id}
          education={edu}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </Box>
  );
}
