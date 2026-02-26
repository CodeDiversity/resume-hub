import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Alert,
  CircularProgress,
  TextField,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { BulletTemplateForm } from '../features/bullets/components/BulletTemplateForm';
import { BulletPreview } from '../features/bullets/components/BulletPreview';
import { useGetTemplatesQuery, useCreateFromTemplateMutation } from '../features/bullets/bulletsApi';
import type { BulletTemplate } from '../services/bullets';

export function AddBulletPage() {
  const navigate = useNavigate();
  const { data: templates = [], isLoading: templatesLoading, error: templatesError } = useGetTemplatesQuery();
  const [createFromTemplate, { isLoading: creating, error: createError }] = useCreateFromTemplateMutation();

  const [selectedTemplate, setSelectedTemplate] = useState<BulletTemplate | null>(null);
  const [action, setAction] = useState('');
  const [result, setResult] = useState('');
  const [metrics, setMetrics] = useState('');
  const [tags, setTags] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    if (!selectedTemplate) return;

    try {
      await createFromTemplate({
        templateId: selectedTemplate.id,
        action,
        result,
        metrics: metrics || undefined,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
      }).unwrap();
      setSuccess(true);
      setTimeout(() => {
        navigate('/bullets');
      }, 1500);
    } catch {
      // Error handling
    }
  };

  if (templatesLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography mt={2}>Loading templates...</Typography>
      </Container>
    );
  }

  if (templatesError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{(templatesError as Error)?.message || 'Failed to load templates'}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Create New Bullet</Typography>
        <Button variant="outlined" onClick={() => navigate('/bullets')}>
          Back to Library
        </Button>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Bullet created successfully! Redirecting to library...
        </Alert>
      )}

      {createError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(createError as Error)?.message || 'Failed to create bullet'}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 1 }}>
          <BulletTemplateForm
            templates={templates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={setSelectedTemplate}
            action={action}
            result={result}
            metrics={metrics}
            onActionChange={setAction}
            onResultChange={setResult}
            onMetricsChange={setMetrics}
          />

          {selectedTemplate && (
            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Tags (comma-separated)"
                placeholder="leadership, technical, project"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                helperText="Optional: Add tags to organize your bullet"
              />
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1 }}>
          <BulletPreview action={action} result={result} metrics={metrics} />
        </Box>
      </Box>

      {selectedTemplate && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSave}
            disabled={creating || !action.trim()}
          >
            {creating ? 'Saving...' : 'Save to Library'}
          </Button>
        </Box>
      )}
    </Container>
  );
}

export default AddBulletPage;
