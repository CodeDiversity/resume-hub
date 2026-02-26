import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  Paper,
  Chip,
} from '@mui/material';
import type { BulletTemplate } from '../../../services/bullets';

interface BulletTemplateFormProps {
  templates: BulletTemplate[];
  onTemplateSelect: (template: BulletTemplate | null) => void;
  selectedTemplate: BulletTemplate | null;
  action: string;
  result: string;
  metrics: string;
  onActionChange: (value: string) => void;
  onResultChange: (value: string) => void;
  onMetricsChange: (value: string) => void;
}

export function BulletTemplateForm({
  templates,
  onTemplateSelect,
  selectedTemplate,
  action,
  result,
  metrics,
  onActionChange,
  onResultChange,
  onMetricsChange,
}: BulletTemplateFormProps) {
  const handleTemplateChange = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId) || null;
    onTemplateSelect(template);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Choose a Template
      </Typography>

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel id="template-select-label">Template</InputLabel>
        <Select
          labelId="template-select-label"
          value={selectedTemplate?.id || ''}
          label="Template"
          onChange={(e) => handleTemplateChange(e.target.value)}
        >
          {templates.map((template) => (
            <MenuItem key={template.id} value={template.id}>
              <Box>
                <Typography variant="body1">{template.name}</Typography>
                <Chip
                  label={template.category}
                  size="small"
                  sx={{ mt: 0.5, mr: 1 }}
                />
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {selectedTemplate && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Fill in Your Details
          </Typography>

          <TextField
            fullWidth
            label="Action (What you did)"
            placeholder={selectedTemplate.actionPrompt}
            value={action}
            onChange={(e) => onActionChange(e.target.value)}
            helperText={selectedTemplate.actionPrompt}
            sx={{ mb: 2 }}
            multiline
            rows={2}
          />

          <TextField
            fullWidth
            label="Result (The outcome)"
            placeholder={selectedTemplate.resultPrompt}
            value={result}
            onChange={(e) => onResultChange(e.target.value)}
            helperText={selectedTemplate.resultPrompt}
            sx={{ mb: 2 }}
            multiline
            rows={2}
          />

          <TextField
            fullWidth
            label="Metrics (Optional)"
            placeholder={selectedTemplate.metricsPrompt}
            value={metrics}
            onChange={(e) => onMetricsChange(e.target.value)}
            helperText={selectedTemplate.metricsPrompt || 'Optional metrics or numbers'}
            sx={{ mb: 2 }}
          />
        </>
      )}
    </Paper>
  );
}
