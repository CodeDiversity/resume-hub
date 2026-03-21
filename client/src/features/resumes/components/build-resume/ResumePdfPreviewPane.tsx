import { useState, useMemo } from 'react';
import { Box, Paper, Typography, Drawer, IconButton, useMediaQuery, useTheme } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { PDFViewer, Document } from '@react-pdf/renderer';
import type { Job } from '@/services/jobs';
import type { Bullet } from '@/services/bullets';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryWithBullets } from '@/services/workHistory';
import type { ResumeSection } from '@/services/resumes';
import type {
  TemplateId,
  FontFamily,
  ResumeBuilderHeader,
} from '@/features/resumes/components/build-resume/types';
import ResumePDF from '@/features/resumes/components/ResumePDF';

interface ResumePdfPreviewPaneProps {
  // Resume data
  name: string;
  header?: ResumeBuilderHeader;
  job?: Job;
  bullets: Bullet[];
  sections: ResumeSection[];
  projects: Project[];
  skills: Skill[];
  education: Education[];
  training: Training[];
  workHistory: WorkHistoryWithBullets[];
  // Styling
  templateId: TemplateId;
  themeColor: string;
  fontFamily: FontFamily;
  // UI state
  previewOpen?: boolean;
  onPreviewOpen?: () => void;
  onPreviewClose?: () => void;
}

export default function ResumePdfPreviewPane({
  name,
  header,
  job,
  bullets,
  sections,
  projects,
  skills,
  education,
  training,
  workHistory,
  templateId,
  themeColor,
  fontFamily,
  previewOpen: controlledPreviewOpen,
  onPreviewOpen,
  onPreviewClose,
}: ResumePdfPreviewPaneProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [internalOpen, setInternalOpen] = useState(false);

  // Use controlled state if provided, otherwise use internal state
  const isOpen = controlledPreviewOpen !== undefined ? controlledPreviewOpen : internalOpen;

  const handleOpen = () => {
    if (onPreviewOpen) {
      onPreviewOpen();
    } else {
      setInternalOpen(true);
    }
  };

  const handleClose = () => {
    if (onPreviewClose) {
      onPreviewClose();
    } else {
      setInternalOpen(false);
    }
  };

  // Create the PDF document - always renders canonical bullets (never draft overrides)
  // Memoize to prevent PDF preview flicker when parent re-renders
  const pdfDocument = useMemo(() => (
    <Document>
      <ResumePDF
        name={name}
        header={header}
        job={job}
        bullets={bullets}
        sections={sections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
        templateId={templateId}
        themeColor={themeColor}
        fontFamily={fontFamily}
      />
    </Document>
  ), [name, header, job, bullets, sections, projects, skills, education, training, workHistory, templateId, themeColor, fontFamily]);

  // Desktop: inline preview pane
  if (!isMobile) {
    return (
      <Paper
        variant="outlined"
        sx={{
          height: '100%',
          minHeight: 500,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'grey.50',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Preview
          </Typography>
        </Box>
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            bgcolor: '#525659',
            p: 2,
          }}
        >
          <PDFViewer
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              minHeight: 600,
            }}
            showToolbar={false}
          >
            {pdfDocument}
          </PDFViewer>
        </Box>
      </Paper>
    );
  }

  // Mobile: preview button + drawer
  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Box
          onClick={handleOpen}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            p: 2,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 1,
            cursor: 'pointer',
            bgcolor: 'grey.50',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'grey.100',
              borderColor: 'primary.main',
            },
          }}
        >
          <VisibilityIcon color="primary" />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Preview Resume
          </Typography>
        </Box>
      </Box>

      <Drawer
        anchor="bottom"
        open={isOpen}
        onClose={handleClose}
        PaperProps={{
          sx: {
            height: '90vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Resume Preview
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            bgcolor: '#525659',
            p: 1,
          }}
        >
          <PDFViewer
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
            }}
            showToolbar={true}
          >
            {pdfDocument}
          </PDFViewer>
        </Box>
      </Drawer>
    </>
  );
}
