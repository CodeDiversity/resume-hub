import { Box, Card, CardContent, Typography, Stack } from '@mui/material';
import type { TemplateId } from '@/features/resumes/components/build-resume/types';

interface TemplateGalleryProps {
  selectedTemplateId: TemplateId;
  onTemplateChange: (templateId: TemplateId) => void;
}

const TEMPLATES = [
  {
    id: 'classic' as TemplateId,
    name: 'Classic',
    description: 'Traditional professional layout',
    thumbnailColor: '#f5f5f5',
    borderColor: '#333333',
  },
  {
    id: 'modern' as TemplateId,
    name: 'Modern',
    description: 'Contemporary design with accent colors',
    thumbnailColor: '#e3f2fd',
    borderColor: '#1976d2',
  },
  {
    id: 'minimal' as TemplateId,
    name: 'Minimal',
    description: 'Clean and understated',
    thumbnailColor: '#fff3e0',
    borderColor: '#e65100',
  },
] as const;

export default function TemplateGallery({
  selectedTemplateId,
  onTemplateChange,
}: TemplateGalleryProps) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
        Choose Template
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        {TEMPLATES.map((template) => {
          const isSelected = template.id === selectedTemplateId;
          return (
            <Card
              key={template.id}
              onClick={() => onTemplateChange(template.id)}
              sx={{
                cursor: 'pointer',
                flex: 1,
                minWidth: 100,
                transition: 'all 0.2s ease',
                border: isSelected ? '2px solid' : '1px solid',
                borderColor: isSelected ? 'primary.main' : 'divider',
                boxShadow: isSelected ? 2 : 0,
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-2px)',
                },
              }}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTemplateChange(template.id);
                }
              }}
            >
              <Box
                sx={{
                  height: 60,
                  bgcolor: template.thumbnailColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: `3px solid ${template.borderColor}`,
                }}
              >
                <Box
                  sx={{
                    width: '60%',
                    height: '70%',
                    bgcolor: 'white',
                    border: `1px solid ${template.borderColor}`,
                    borderRadius: 0.5,
                    display: 'flex',
                    flexDirection: 'column',
                    p: 0.5,
                    gap: 0.25,
                  }}
                >
                  <Box sx={{ height: 4, bgcolor: template.borderColor, width: '40%' }} />
                  <Box sx={{ height: 2, bgcolor: '#ddd', width: '80%' }} />
                  <Box sx={{ height: 2, bgcolor: '#ddd', width: '60%' }} />
                </Box>
              </Box>
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? 'primary.main' : 'text.primary',
                  }}
                >
                  {template.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                  {template.description}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Stack>
    </Box>
  );
}
