import { Box, Typography, Paper, Chip, Button, Divider, Alert, CircularProgress } from '@mui/material';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import type { KeywordAnalysis } from '@/services/parser';
import KeywordAnalysisDisplay from '@/components/parser/KeywordAnalysis';

interface JDParserProps {
  analysis: KeywordAnalysis | null;
  loading: boolean;
  error: string | null;
  onAnalyze: () => void;
  hasJobDescription: boolean;
}

export default function JDParser({ analysis, loading, error, onAnalyze, hasJobDescription }: JDParserProps) {
  const responsibilities = analysis?.responsibilities ?? [];
  const bulletSuggestions = analysis?.bulletSuggestions ?? [];

  if (!hasJobDescription) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        This job doesn't have a job description yet. Add a job description first to analyze keywords.
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AnalyticsIcon color="primary" />
          <Typography variant="h6">JD Keyword Analysis</Typography>
        </Box>
        <Button
          variant="contained"
          onClick={onAnalyze}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <AnalyticsIcon />}
        >
          {loading ? 'Analyzing...' : 'Analyze Keywords'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {analysis && (
        <>
          <KeywordAnalysisDisplay analysis={analysis} />

          {responsibilities.length > 0 && (
            <Paper sx={{ p: 2, mt: 3 }} variant="outlined">
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                Identified Responsibilities
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {responsibilities.slice(0, 5).map((resp, index) => (
                  <Chip key={index} label={resp.substring(0, 50) + (resp.length > 50 ? '...' : '')} size="small" />
                ))}
              </Box>
            </Paper>
          )}

          {bulletSuggestions.length > 0 && (
            <>
              <Divider sx={{ my: 3 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                Suggested Bullets to Add
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {bulletSuggestions.map((suggestion, index) => (
                  <Paper key={index} sx={{ p: 1.5, backgroundColor: '#f5f5f5' }} variant="outlined">
                    <Typography variant="body2">{suggestion}</Typography>
                  </Paper>
                ))}
              </Box>
            </>
          )}
        </>
      )}
    </Box>
  );
}
