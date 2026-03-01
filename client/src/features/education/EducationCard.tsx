import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Education } from '../../services/education';

interface EducationCardProps {
  education: Education;
  onEdit: (education: Education) => void;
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

function formatGPA(gpa: number | undefined): string {
  if (gpa === undefined || gpa === null) return '';
  return `GPA: ${gpa.toFixed(1)}/4.0`;
}

export default function EducationCard({
  education,
  onEdit,
  onDelete,
}: EducationCardProps) {
  return (
    <Card
      sx={{
        boxShadow: 2,
        borderRadius: 2,
        mb: 2,
      }}
    >
      <CardContent sx={{ pb: '16px !important' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1}>
            <Typography variant="h6" component="div">
              {education.institution}
            </Typography>
            <Typography variant="body1" color="text.primary" sx={{ mt: 0.5 }}>
              {education.degree} in {education.fieldOfStudy}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {formatDateRange(education.startDate, education.endDate)}
            </Typography>
            {education.gpa !== undefined && education.gpa !== null && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {formatGPA(education.gpa)}
              </Typography>
            )}
            {education.honors && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Honors: {education.honors}
              </Typography>
            )}
            {education.description && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {education.description}
              </Typography>
            )}
          </Box>
          <Box>
            <IconButton onClick={() => onEdit(education)} size="small">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={() => onDelete(education.id)} size="small" color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
