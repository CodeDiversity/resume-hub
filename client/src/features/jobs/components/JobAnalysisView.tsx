import React from 'react';
import { Box, Typography, Paper, Chip, Stack, Alert, CircularProgress, Divider, Grid, Card, CardContent, Button } from '@mui/material';
import { 
  LightbulbOutlined as LightbulbIcon, 
  AddCircleOutline as AddIcon, 
  EditNote as CreateIcon, 
  CheckCircleOutline as DoneIcon 
} from '@mui/icons-material';
import HighlightedText from './HighlightedText';
import { MatchGauge } from './MatchGauge';
import { MatchComparison } from './MatchComparison';
import { useGetJobAnalysisQuery, ActionType, SuggestionCategory } from '../jobsApi';
import type { Job } from '../../../services/jobs';
import type { Suggestion } from '../jobsApi';

interface JobAnalysisViewProps {
  job: Job;
}

const SuggestionItem: React.FC<{ suggestion: Suggestion }> = ({ suggestion }) => {
  const getIcon = () => {
    switch (suggestion.action) {
      case ActionType.ADD_TO_RESUME: return <AddIcon color="primary" />;
      case ActionType.CREATE_CONTENT: return <CreateIcon color="warning" />;
      case ActionType.UPDATE_SKILLS: return <DoneIcon color="success" />;
      default: return <LightbulbIcon />;
    }
  };

  const getButtonText = () => {
    switch (suggestion.action) {
      case ActionType.ADD_TO_RESUME: return 'Add to Resume';
      case ActionType.CREATE_CONTENT: return 'Create Bullet';
      case ActionType.UPDATE_SKILLS: return 'Update Skills';
      default: return 'Take Action';
    }
  };

  return (
    <Card variant="outlined" sx={{ mb: 2, borderLeft: '4px solid', borderColor: suggestion.category === SuggestionCategory.CONTENT_GAP ? 'warning.main' : 'primary.main' }}>
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <Box sx={{ mt: 0.5 }}>{getIcon()}</Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                {suggestion.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {suggestion.description}
              </Typography>
            </Box>
          </Box>
          <Button size="small" variant="text" sx={{ ml: 2, whiteSpace: 'nowrap' }}>
            {getButtonText()}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

const JobAnalysisView: React.FC<JobAnalysisViewProps> = ({ job }) => {
  const { data: analysis, isLoading, error } = useGetJobAnalysisQuery(job.id, {
    skip: !job.id || !job.jobDescription
  });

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
        Match Analysis
      </Typography>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load match analysis. Please ensure your profile is complete.
        </Alert>
      ) : analysis ? (
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={3} alignItems="center" sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <MatchGauge score={analysis.score} />
            </Grid>
            <Grid item xs={12} md={9}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50', borderLeft: '4px solid', borderColor: 'primary.main' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                  Match Summary
                </Typography>
                <Typography variant="body1">
                  {analysis.summary}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <MatchComparison 
            matched={analysis.matched} 
            missing={analysis.missing} 
            suggestions={analysis.suggestions}
          />
          
          {analysis.suggestions && analysis.suggestions.length > 0 && (
            <>
              <Typography variant="h6" sx={{ mt: 4, mb: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <LightbulbIcon color="primary" />
                Actionable Insights
              </Typography>
              <Box sx={{ mb: 2 }}>
                {analysis.suggestions.map((suggestion) => (
                  <SuggestionItem key={suggestion.id} suggestion={suggestion} />
                ))}
              </Box>
            </>
          )}

          <Divider sx={{ my: 4 }} />
        </Box>
      ) : null}

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Keyword Highlighting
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
