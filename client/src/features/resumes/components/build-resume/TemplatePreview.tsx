/**
 * TemplatePreview component for rendering a single template at reduced scale.
 *
 * Features:
 * - Lazy loading via Intersection Observer
 * - Skeleton placeholder until visible
 * - CSS transform scaling (0.35x)
 * - Hover interactions with scale and shadow
 * - Click to open full-size modal preview
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Dialog,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import type { TemplateId } from '@/features/resumes/components/build-resume/types';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { ModernHtml } from '@/features/resumes/components/templates/ModernHtml';
import { ClassicHtml } from '@/features/resumes/components/templates/ClassicHtml';
import { MinimalHtml } from '@/features/resumes/components/templates/MinimalHtml';
import { TwoColumnHtml } from '@/features/resumes/components/templates/TwoColumnHtml';
import { ExecutiveHtml } from '@/features/resumes/components/templates/ExecutiveHtml';
import { BoldHtml } from '@/features/resumes/components/templates/BoldHtml';
import { SAMPLE_RESUME_DATA } from '@/features/resumes/components/build-resume/templatePreviewData';

interface TemplatePreviewProps {
  templateId: TemplateId;
  isSelected: boolean;
  onSelect: () => void;
}

/**
 * Theme colors for each template.
 */
const TEMPLATE_THEME_COLORS: Record<TemplateId, string> = {
  modern: '#2563eb',
  classic: '#334155',
  minimal: '#9a3412',
  'two-column': '#7c3aed',
  'executive': '#1e3a5f',
  'bold': '#dc2626',
};

/**
 * Template display names.
 */
const TEMPLATE_NAMES: Record<TemplateId, string> = {
  modern: 'Modern',
  classic: 'Classic',
  minimal: 'Minimal',
  'two-column': 'Two-Column',
  'executive': 'Executive',
  'bold': 'Bold',
};

/**
 * Gets the HTML template component for a given template ID.
 */
function getHtmlTemplateComponent(id: TemplateId) {
  switch (id) {
    case 'modern':
      return ModernHtml;
    case 'classic':
      return ClassicHtml;
    case 'minimal':
      return MinimalHtml;
    case 'two-column':
      return TwoColumnHtml;
    case 'executive':
      return ExecutiveHtml;
    case 'bold':
      return BoldHtml;
    default:
      return ModernHtml;
  }
}

/**
 * TemplatePreview component that renders a single template at reduced scale.
 */
export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  templateId,
  isSelected,
  onSelect,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  // Lazy loading via Intersection Observer
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '100px', // Start loading slightly before visible
        threshold: 0,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  // Mark as loaded after a short delay when visible
  useEffect(() => {
    if (isVisible && !isLoaded) {
      const timer = setTimeout(() => {
        setIsLoaded(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isVisible, isLoaded]);

  const handleClick = useCallback(() => {
    onSelect();
  }, [onSelect]);

  const handlePreviewClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect();
      }
    },
    [onSelect]
  );

  const themeColor = TEMPLATE_THEME_COLORS[templateId];

  // Prepare preview data with the appropriate theme color
  const previewData: TemplateProps = {
    ...SAMPLE_RESUME_DATA,
    themeColor,
    fontFamily: templateId === 'minimal' ? 'Georgia' : templateId === 'classic' ? 'Roboto' : templateId === 'two-column' ? 'Inter' : 'Inter',
  };

  return (
    <>
      <Card
        ref={containerRef}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        sx={{
          cursor: 'pointer',
          flex: 1,
          minWidth: 100,
          transition: 'all 0.2s ease',
          border: isSelected ? '2px solid' : '1px solid',
          borderColor: isSelected ? themeColor : 'divider',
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
        aria-label={`${TEMPLATE_NAMES[templateId]} template preview`}
      >
        {/* Preview area - fixed height to match original thumbnail */}
        <Box
          sx={{
            height: 82,
            background: templateId === 'modern'
              ? 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)'
              : templateId === 'classic'
              ? 'linear-gradient(135deg, #f9fafb 0%, #e5e7eb 100%)'
              : templateId === 'two-column'
              ? 'linear-gradient(135deg, #ede9fe 0%, #f3e8ff 100%)'
              : templateId === 'executive'
              ? 'linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 100%)'
              : templateId === 'bold'
              ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)'
              : 'linear-gradient(135deg, #fefce8 0%, #fff7ed 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: `1px solid ${themeColor}33`,
            position: 'relative',
            overflow: 'hidden',
            cursor: 'zoom-in',
            '&:hover .preview-overlay': { opacity: 1 },
          }}
          onClick={handlePreviewClick}
          title="Click to view larger"
        >
          {/* Zoom-in affordance overlay */}
          <Box
            className="preview-overlay"
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.85)',
              opacity: 0,
              transition: 'opacity 0.2s ease',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            <VisibilityIcon sx={{ fontSize: 28, color: themeColor }} />
          </Box>
          {isVisible ? (
            isLoaded ? (
              <Box
                sx={{
                  width: '200%',
                  height: '200%',
                  transform: 'scale(0.35)',
                  transformOrigin: 'top left',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  pointerEvents: 'none',
                  opacity: 0.9,
                }}
              >
                {React.createElement(getHtmlTemplateComponent(templateId), previewData)}
              </Box>
            ) : (
              <SkeletonPlaceholder themeColor={themeColor} />
            )
          ) : (
            <SkeletonPlaceholder themeColor={themeColor} />
          )}
        </Box>

        {/* Card content */}
        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: isSelected ? 700 : 500,
              color: isSelected ? themeColor : 'text.primary',
            }}
          >
            {TEMPLATE_NAMES[templateId]}
          </Typography>
        </CardContent>
      </Card>

      {/* Full-size modal preview */}
      <Dialog
        open={isModalOpen}
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            overflow: 'hidden',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
            {TEMPLATE_NAMES[templateId]} Template Preview
          </Typography>
          <IconButton onClick={handleCloseModal} size="small" aria-label="Close preview">
            <CloseIcon />
          </IconButton>
        </Box>
        <Box
          sx={{
            p: 3,
            maxHeight: '70vh',
            overflow: 'auto',
            bgcolor: 'background.paper',
          }}
        >
          {React.createElement(getHtmlTemplateComponent(templateId), previewData)}
        </Box>
      </Dialog>
    </>
  );
};

/**
 * Skeleton placeholder shown while the preview is loading.
 */
function SkeletonPlaceholder({ themeColor }: { themeColor: string }) {
  return (
    <Box
      sx={{
        width: '68%',
        height: '72%',
        bgcolor: 'white',
        border: `1px solid ${themeColor}`,
        borderRadius: 1,
        display: 'flex',
        flexDirection: 'column',
        p: 0.75,
        gap: 0.4,
        boxShadow: '0 8px 18px rgba(15, 23, 42, 0.08)',
        animation: 'pulse 1.5s ease-in-out infinite',
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
      }}
    >
      <Box
        sx={{
          height: 5,
          bgcolor: themeColor,
          width: themeColor === '#9a3412' ? '34%' : '46%',
          borderRadius: 999,
        }}
      />
      <Box sx={{ height: 2, bgcolor: '#cbd5e1', width: '82%', borderRadius: 999 }} />
      <Box sx={{ height: 2, bgcolor: '#e2e8f0', width: '100%', borderRadius: 999 }} />
      <Box
        sx={{
          height: 2,
          bgcolor: '#e2e8f0',
          width: themeColor === '#2563eb' ? '72%' : '64%',
          borderRadius: 999,
        }}
      />
    </Box>
  );
}

export default TemplatePreview;
