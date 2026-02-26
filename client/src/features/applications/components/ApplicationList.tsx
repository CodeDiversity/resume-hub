import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  type ChipProps,
  IconButton,
  Box,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import type { Application } from '../../../services/applications';

interface ApplicationListProps {
  applications: Application[];
  onDelete: (id: string) => void;
  onEdit: (application: Application) => void;
}

const getStageColor = (stage: string) => {
  switch (stage) {
    case 'APPLIED':
      return 'info';
    case 'INTERVIEW':
      return 'warning';
    case 'OFFER':
      return 'success';
    case 'REJECTED':
      return 'error';
    case 'GHOSTED':
      return 'default';
    default:
      return 'default';
  }
};

export function ApplicationList({ applications, onDelete, onEdit }: ApplicationListProps) {
  if (applications.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">No applications found</Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Company</TableCell>
            <TableCell>Title</TableCell>
            <TableCell>Stage</TableCell>
            <TableCell>Applied Date</TableCell>
            <TableCell>Notes</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {applications.map((application) => (
            <TableRow key={application.id} hover>
              <TableCell>{application.job.company}</TableCell>
              <TableCell>{application.job.title}</TableCell>
              <TableCell>
                <Chip
                  label={application.stage}
                  color={getStageColor(application.stage) as ChipProps['color']}
                  size="small"
                />
              </TableCell>
              <TableCell>
                {new Date(application.appliedDate).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Typography
                  variant="body2"
                  sx={{
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {application.notes || '-'}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <IconButton size="small" onClick={() => onEdit(application)}>
                  <EditIcon />
                </IconButton>
                <IconButton size="small" onClick={() => onDelete(application.id)}>
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
