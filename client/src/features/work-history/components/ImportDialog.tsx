import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  parseWorkHistory,
  importWorkHistory,
  type ParsedWorkHistoryEntry,
  type CreateWorkHistoryDto,
} from '../../../services/workHistory';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`import-tabpanel-${index}`}
      aria-labelledby={`import-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImportComplete: (importedCount: number, skippedCount: number) => void;
}

export default function ImportDialog({ open, onClose, onImportComplete }: ImportDialogProps) {
  const [tabValue, setTabValue] = useState(0);
  const [text, setText] = useState('');
  const [parsedEntries, setParsedEntries] = useState<ParsedWorkHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setText('');
    setParsedEntries([]);
    setError(null);
    setImportResult(null);
  };

  const handleParse = async () => {
    if (!text.trim()) {
      setError('Please paste some text to parse');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await parseWorkHistory(text);
      setParsedEntries(result.entries);

      if (result.entries.length === 0) {
        setError('No work history entries could be parsed from the text. Please check the format and try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse work history');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedEntries.length === 0) return;

    setImporting(true);
    setError(null);

    try {
      // Convert parsed entries to DTO format
      const entries: CreateWorkHistoryDto[] = parsedEntries.map((entry) => ({
        company: entry.company,
        title: entry.title,
        startDate: entry.startDate,
        endDate: entry.endDate,
        location: entry.location,
      }));

      const result = await importWorkHistory(entries);
      setImportResult({
        imported: result.imported.length,
        skipped: result.skipped.length,
      });
      onImportComplete(result.imported.length, result.skipped.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import work history');
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setText('');
    setParsedEntries([]);
    setError(null);
    setImportResult(null);
    onClose();
  };

  const getConfidenceColor = (confidence: number): 'success' | 'warning' | 'error' => {
    if (confidence >= 70) return 'success';
    if (confidence >= 40) return 'warning';
    return 'error';
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Import Work History</DialogTitle>
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Paste Resume Text" id="import-tab-0" />
            <Tab label="LinkedIn" id="import-tab-1" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Paste your resume text or work experience section. The parser will try to extract job titles,
            companies, dates, and locations.
          </Typography>
          <TextField
            multiline
            rows={8}
            fullWidth
            placeholder="Senior Engineer at Google&#10;Jan 2020 - Present&#10;San Francisco, CA&#10;&#10;Led the team to build..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={loading || importing}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Copy and paste your LinkedIn experience section. This includes job titles, companies,
            dates, and descriptions.
          </Typography>
          <TextField
            multiline
            rows={8}
            fullWidth
            placeholder="Senior Software Engineer&#10;Google&#10;Jan 2020 - Present&#10;San Francisco Bay Area..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={loading || importing}
          />
        </TabPanel>

        {loading && <LinearProgress sx={{ mt: 2 }} />}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {importResult && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Successfully imported {importResult.imported} entries
            {importResult.skipped > 0 && `. ${importResult.skipped} entries were skipped due to date overlaps.`}
          </Alert>
        )}

        {parsedEntries.length > 0 && !importResult && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Parsed Entries ({parsedEntries.length})
            </Typography>
            {parsedEntries.map((entry, index) => (
              <Card key={index} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                <CardContent sx={{ pb: 1, '&:last-child': { pb: 1 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="subtitle2">{entry.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {entry.company}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {entry.startDate}
                        {entry.endDate ? ` - ${entry.endDate}` : ' - Present'}
                        {entry.location && ` | ${entry.location}`}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${entry.confidence}%`}
                      size="small"
                      color={getConfidenceColor(entry.confidence)}
                    />
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        {parsedEntries.length === 0 && !importResult && (
          <Button
            onClick={handleParse}
            variant="contained"
            disabled={loading || !text.trim()}
          >
            {loading ? 'Parsing...' : 'Parse'}
          </Button>
        )}
        {parsedEntries.length > 0 && !importResult && (
          <Button
            onClick={handleImport}
            variant="contained"
            disabled={importing}
          >
            {importing ? 'Importing...' : `Import ${parsedEntries.length} Entries`}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
