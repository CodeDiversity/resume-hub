import { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Skeleton,
  Alert,
  Typography,
  Tabs,
  Tab,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { useGetCoverLetterTemplatesQuery } from '@/features/coverLetters/coverLetterTemplatesApi';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';
import CategoryChip from '@/features/coverLetters/components/CategoryChip';

const CATEGORIES = ['All', 'Technical', 'Management', 'Creative'];

interface TemplateTableProps {
  onEdit: (template: CoverLetterTemplate) => void;
  onDelete: (template: CoverLetterTemplate) => void;
  onClone: (template: CoverLetterTemplate) => void;
}

export default function TemplateTable({ onEdit, onDelete, onClone }: TemplateTableProps) {
  const [tabValue, setTabValue] = useState('All');

  const { data: templates = [], isLoading, error } = useGetCoverLetterTemplatesQuery();

  // Sort by updatedAt descending (newest first) per D-08
  const sortedTemplates = useMemo(() => {
    return [...templates].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [templates]);

  // Filter by category tab
  const filteredTemplates = useMemo(() => {
    if (tabValue === 'All') return sortedTemplates;
    return sortedTemplates.filter((t) => t.category === tabValue);
  }, [sortedTemplates, tabValue]);

  if (isLoading) {
    return (
      <Box>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} variant="rounded" width={80} height={32} />
          ))}
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Last Modified</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[1, 2, 3].map((n) => (
                <TableRow key={n}>
                  <TableCell><Skeleton width="60%" /></TableCell>
                  <TableCell><Skeleton variant="rounded" width={80} height={24} /></TableCell>
                  <TableCell><Skeleton width="40%" /></TableCell>
                  <TableCell><Skeleton variant="circular" width={32} height={32} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load templates. Please refresh the page or try again later.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Category Filter Tabs per D-06 */}
      <Tabs
        value={tabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
        sx={{ mb: 2 }}
      >
        {CATEGORIES.map((cat) => (
          <Tab key={cat} label={cat} value={cat} />
        ))}
      </Tabs>

      {filteredTemplates.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No templates yet</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Create your first cover letter template to speed up job applications. Templates store structured sections you can reuse across applications.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Last Modified</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTemplates.map((template) => (
                <TableRow key={template.id} hover>
                  <TableCell>{template.name}</TableCell>
                  <TableCell>
                    <CategoryChip category={template.category} />
                  </TableCell>
                  <TableCell>
                    {new Date(template.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => onClone(template)}
                      size="small"
                      title="Duplicate"
                    >
                      <ContentCopy />
                    </IconButton>
                    <IconButton
                      onClick={() => onEdit(template)}
                      size="small"
                      title="Edit"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => onDelete(template)}
                      size="small"
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
