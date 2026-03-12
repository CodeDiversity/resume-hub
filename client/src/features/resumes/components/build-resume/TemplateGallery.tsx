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
    description: 'Balanced hierarchy with polished dividers',
    thumbnailColor: 'linear-gradient(135deg, #f9fafb 0%, #e5e7eb 100%)',
    borderColor: '#334155',
  },
  {
    id: 'modern' as TemplateId,
    name: 'Modern',
    description: 'Bold header cards and stronger color accents',
    thumbnailColor: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
    borderColor: '#2563eb',
  },
  {
    id: 'minimal' as TemplateId,
    name: 'Minimal',
    description: 'Quiet typography with airy spacing',
    thumbnailColor: 'linear-gradient(135deg, #fefce8 0%, #fff7ed 100%)',
    borderColor: '#9a3412',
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
                borderColor: isSelected ? template.borderColor : 'divider',
                boxShadow: isSelected ? 4 : 0,
                borderRadius: 2,
                overflow: 'hidden',
                '&:hover': {
                  boxShadow: 4,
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
                  height: 82,
                  background: template.thumbnailColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: `1px solid ${template.borderColor}33`,
                }}
              >
                <Box
                  sx={{
                    width: '68%',
                    height: '72%',
                    bgcolor: 'white',
                    border: `1px solid ${template.borderColor}`,
                    borderRadius: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    p: 0.75,
                    gap: 0.4,
                    boxShadow: '0 8px 18px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  <Box sx={{ height: 5, bgcolor: template.borderColor, width: template.id === 'minimal' ? '34%' : '46%', borderRadius: 999 }} />
                  <Box sx={{ height: 2, bgcolor: '#cbd5e1', width: '82%', borderRadius: 999 }} />
                  <Box sx={{ height: 2, bgcolor: '#e2e8f0', width: '100%', borderRadius: 999 }} />
                  <Box sx={{ height: 2, bgcolor: '#e2e8f0', width: template.id === 'modern' ? '72%' : '64%', borderRadius: 999 }} />
                </Box>
              </Box>
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? template.borderColor : 'text.primary',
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
