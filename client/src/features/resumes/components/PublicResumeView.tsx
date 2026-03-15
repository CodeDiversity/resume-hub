import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { PDFDownloadLink, Document } from '@react-pdf/renderer';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ResumePDF from '@/features/resumes/components/ResumePDF';
import { buildResumeRenderModel } from '@/features/resumes/utils/resumeRenderModel';
import { getHtmlTemplateComponent } from '@/features/resumes/utils/templateRegistry';
import type { Bullet } from '@/services/bullets';
import type { ResumeSection } from '@/services/resumes';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryWithBullets } from '@/services/workHistory';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Formats a name for use in filenames.
 * Converts to lowercase and replaces spaces with hyphens.
 * Example: "John Doe" -> "john-doe"
 */
function formatFilename(name: string): string {
  return name.replace(/\s+/g, '-').toLowerCase();
}

interface PublicResumeUser {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface ResumeBuilderHeader {
  headerDisplayName?: string | null;
  headerTitle?: string | null;
  headerEmail?: string | null;
  headerPhone?: string | null;
  headerLinkedIn?: string | null;
  headerWebsite?: string | null;
  headerLocation?: string | null;
}

interface PublicResumeData {
  id: string;
  name: string;
  sections: ResumeSection[];
  selectedBullets: string[];
  user?: PublicResumeUser;
  job?: Job;
  bullets?: Bullet[];
  workHistory?: WorkHistoryWithBullets[];
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  templateId?: string;
  themeColor?: string;
  fontFamily?: string;
  // Resume-owned header fields (Phase 88)
  header?: ResumeBuilderHeader;
}

export default function PublicResumeView() {
  const { slug } = useParams<{ slug: string }>();
  const [resume, setResume] = useState<PublicResumeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchPublicResume() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE}/public/resumes/${slug ?? ''}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('not_found');
          }
          throw new Error('request_failed');
        }

        const data = (await response.json()) as Partial<PublicResumeData>;
        if (isMounted) {
          setResume({
            id: data.id ?? '',
            name: data.name ?? 'Public Resume',
            sections: Array.isArray(data.sections) ? data.sections : [],
            selectedBullets: Array.isArray(data.selectedBullets)
              ? data.selectedBullets
              : [],
            user: data.user,
            job: data.job,
            bullets: Array.isArray(data.bullets) ? data.bullets : [],
            workHistory: Array.isArray(data.workHistory) ? data.workHistory : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            skills: Array.isArray(data.skills) ? data.skills : [],
            education: Array.isArray(data.education) ? data.education : [],
            training: Array.isArray(data.training) ? data.training : [],
            templateId: data.templateId,
            themeColor: data.themeColor,
            fontFamily: data.fontFamily,
            // Resume-owned header fields (Phase 88)
            header: data.header,
          });
        }
      } catch {
        if (!isMounted) {
          return;
        }

        // Use neutral messaging that doesn't leak status (404 vs private)
        // This protects existence-privacy for private resumes
        setError('This resume is unavailable');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchPublicResume();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Use resume-owned header if available, fallback to user profile for legacy compatibility
  const header = resume?.header;
  const fullName = header?.headerDisplayName ?? resume?.user?.fullName ?? resume?.name ?? 'Public Resume';

  // Get styling from resume
  const templateId = resume?.templateId || 'classic';
  const themeColor = resume?.themeColor || '#333333';
  const fontFamily = resume?.fontFamily || 'Roboto';

  const renderModel = useMemo(
    () =>
      buildResumeRenderModel({
        sections: resume?.sections ?? [],
        bullets: resume?.bullets ?? [],
        workHistory: resume?.workHistory ?? [],
        skills: resume?.skills ?? [],
        projects: resume?.projects ?? [],
      }),
    [
      resume?.sections,
      resume?.bullets,
      resume?.workHistory,
      resume?.skills,
      resume?.projects,
    ],
  );

  // Get the HTML template component
  const HtmlTemplate = getHtmlTemplateComponent(templateId);

  const publicPdfDocument = useMemo(
    () => (
      <Document>
        <ResumePDF
          header={header}
          name={fullName}
          email={undefined}
          phone={undefined}
          address={undefined}
          bullets={resume?.bullets ?? []}
          sections={resume?.sections ?? []}
          workHistory={resume?.workHistory ?? []}
          projects={resume?.projects ?? []}
          skills={resume?.skills ?? []}
          education={resume?.education ?? []}
          training={resume?.training ?? []}
          templateId={templateId}
          themeColor={themeColor}
          fontFamily={fontFamily}
        />
      </Document>
    ),
    [
      header,
      fullName,
      resume?.bullets,
      resume?.sections,
      resume?.workHistory,
      resume?.projects,
      resume?.skills,
      resume?.education,
      resume?.training,
      templateId,
      themeColor,
      fontFamily,
    ],
  );

  return (
    <Box sx={{ px: 2, py: 4 }}>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>{`${header?.headerDisplayName ?? fullName} - Public Resume`}</title>
      </Helmet>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && error && (
        <Paper
          sx={{
            p: 6,
            maxWidth: 600,
            mx: 'auto',
            textAlign: 'center',
            bgcolor: 'grey.50',
          }}
        >
          <Typography variant="h5" color="text.secondary" gutterBottom>
            {error}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            The requested resume may have been removed or made private.
          </Typography>
        </Paper>
      )}

      {!isLoading && !error && resume && (
        <Paper
          sx={{
            maxWidth: 900,
            mx: 'auto',
            bgcolor: 'white',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
        >
          <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
            <PDFDownloadLink
              document={publicPdfDocument}
              fileName={`${formatFilename(fullName)}-resume.pdf`}
              style={{ textDecoration: 'none' }}
            >
              {({ loading }) => (
                <Button
                  component="span"
                  variant="contained"
                  size="small"
                  startIcon={<DownloadIcon />}
                  disabled={loading}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                    px: 1.75,
                  }}
                >
                  {loading ? 'Preparing PDF...' : 'Download PDF'}
                </Button>
              )}
            </PDFDownloadLink>
          </Box>

          {/* Render resume content using the selected template */}
          <HtmlTemplate
            header={header}
            name={fullName}
            email={undefined}
            phone={undefined}
            address={undefined}
            job={resume.job}
            visibleSections={renderModel.visibleSections}
            sectionBullets={renderModel.sectionBullets}
            workHistory={renderModel.workHistory}
            skills={renderModel.skills}
            projects={renderModel.projects}
            education={resume.education ?? []}
            training={resume.training ?? []}
            themeColor={themeColor}
            fontFamily={fontFamily}
          />
        </Paper>
      )}
    </Box>
  );
}
