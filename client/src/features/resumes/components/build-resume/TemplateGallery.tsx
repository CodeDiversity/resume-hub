/**
 * TemplateGallery component for selecting a resume template.
 *
 * Renders actual HTML template previews instead of abstract colored boxes,
 * allowing users to see meaningful previews of their resume layout.
 */

import { Box, Typography, Stack } from '@mui/material';
import type { TemplateId } from '@/features/resumes/components/build-resume/types';
import { TemplatePreview } from '@/features/resumes/components/build-resume/TemplatePreview';

interface TemplateGalleryProps {
  selectedTemplateId: TemplateId;
  onTemplateChange: (templateId: TemplateId) => void;
}

const TEMPLATES = [
  {
    id: 'classic' as TemplateId,
    name: 'Classic',
    description: 'Balanced hierarchy with polished dividers',
  },
  {
    id: 'modern' as TemplateId,
    name: 'Modern',
    description: 'Bold header cards and stronger color accents',
  },
  {
    id: 'minimal' as TemplateId,
    name: 'Minimal',
    description: 'Quiet typography with airy spacing',
  },
  {
    id: 'two-column' as TemplateId,
    name: 'Two-Column',
    description: 'Left sidebar with contact and skills, right column with experience',
  },
  {
    id: 'executive' as TemplateId,
    name: 'Executive',
    description: 'Traditional formal layout with professional styling',
  },
  {
    id: 'bold' as TemplateId,
    name: 'Bold',
    description: 'Strong colored accent bar with high-contrast typography',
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
            <TemplatePreview
              key={template.id}
              templateId={template.id}
              isSelected={isSelected}
              onSelect={() => onTemplateChange(template.id)}
            />
          );
        })}
      </Stack>
    </Box>
  );
}
