import { Box, Typography, CircularProgress, Chip, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import type { KeywordAnalysis } from '@/services/parser';

interface KeywordAnalysisProps {
  analysis: KeywordAnalysis;
}

export default function KeywordAnalysisDisplay({ analysis }: KeywordAnalysisProps) {
  const coverageScore = analysis.coverageScore ?? 0;
  const matchedKeywords = analysis.matchedKeywords ?? [];
  const missingKeywords = analysis.missingKeywords ?? [];

  const getCoverageColor = (score: number) => {
    if (score >= 70) return '#4caf50';
    if (score >= 40) return '#ff9800';
    return '#f44336';
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Box sx={{ position: 'relative', display: 'inline-flex', mr: 2 }}>
          <CircularProgress
            variant="determinate"
            value={100}
            size={80}
            sx={{ color: '#e0e0e0' }}
          />
          <CircularProgress
            variant="determinate"
            value={coverageScore}
            size={80}
            sx={{
              color: getCoverageColor(coverageScore),
              position: 'absolute',
              left: 0,
            }}
          />
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
              {coverageScore}%
            </Typography>
          </Box>
        </Box>
        <Box>
          <Typography variant="h6" gutterBottom>
            Coverage Score
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {coverageScore >= 70
              ? 'Great match! Your bullets cover most keywords.'
              : coverageScore >= 40
              ? 'Good start. Consider adding more relevant bullets.'
              : 'Low coverage. Add bullets for the missing keywords.'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        <Paper sx={{ p: 2, flex: 1 }} variant="outlined">
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, color: '#4caf50' }}>
            Matched Keywords ({matchedKeywords.length})
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {matchedKeywords.length > 0 ? (
              matchedKeywords.map((keyword) => (
                <Chip
                  key={keyword}
                  label={keyword}
                  size="small"
                  icon={<CheckCircleIcon />}
                  sx={{ backgroundColor: '#e8f5e9', color: '#2e7d32' }}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No matched keywords found
              </Typography>
            )}
          </Box>
        </Paper>

        <Paper sx={{ p: 2, flex: 1 }} variant="outlined">
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, color: '#f44336' }}>
            Missing Keywords ({missingKeywords.length})
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {missingKeywords.length > 0 ? (
              missingKeywords.map((keyword) => (
                <Chip
                  key={keyword}
                  label={keyword}
                  size="small"
                  icon={<CancelIcon />}
                  sx={{ backgroundColor: '#ffebee', color: '#c62828' }}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                All keywords covered!
              </Typography>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
