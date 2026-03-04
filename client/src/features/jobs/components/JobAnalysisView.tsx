import React from 'react';
import { Box, Typography, Paper, Divider, Chip, Stack, Alert } from '@mui/material';
import HighlightedText from './HighlightedText';
import { Job } from '../../../services/jobs';

interface JobAnalysisViewProps {
  job: Job;
}

const JobAnalysisView: React.FC<JobAnalysisViewProps> = ({ job }) => {
  const keywords = job.keywords || [];

  const counts = keywords.reduce((acc, kw) => {
    const category = kw.category.toUpperCase();
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (!job.jobDescription) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        Add a job description to see the keyword analysis.
      </Alert>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Keyword Analysis
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Below are the keywords identified in the job description, categorized by their type.
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
        {Object.entries(counts).length > 0 ? (
          Object.entries(counts).map(([category, count]) => (
            <Chip 
              key={category} 
              label={`${category}: ${count}`} 
              variant="filled" 
              size="small"
              color={
                category === 'TECHNICAL' ? 'primary' : 
                category === 'SOFT' ? 'secondary' : 
                category === 'TOOL' ? 'warning' : 'default'
              }
              sx={{ opacity: 0.8 }}
            />
          ))
        ) : (
          <Typography variant="body2" color="text.secondary">
            No keywords detected. Try parsing the JD keywords.
          </Typography>
        )}
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          bgcolor: 'grey.50',
          minHeight: '200px'
        }}
      >
        <HighlightedText text={job.jobDescription} highlights={keywords} />
      </Paper>
    </Box>
  );
};

export default JobAnalysisView;
