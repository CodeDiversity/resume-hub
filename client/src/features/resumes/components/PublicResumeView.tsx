import { useEffect, useMemo, useState } from 'react';
import { Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { PDFDownloadLink, Text, View } from '@react-pdf/renderer';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PDFLayout from '@/features/resumes/components/resume-pdf/PDFLayout';
import type { ResumeSection } from '@/services/resumes';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface PublicResumeUser {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface PublicResumeData {
  id: string;
  name: string;
  sections?: ResumeSection[];
  selectedBullets?: string[];
  user?: PublicResumeUser;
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

        const data = (await response.json()) as PublicResumeData;
        if (isMounted) {
          setResume(data);
        }
      } catch (err) {
        if (!isMounted) {
          return;
        }

        if (err instanceof Error && err.message === 'not_found') {
          setError('Resume Not Found or Private');
          return;
        }

        setError('Unable to load public resume');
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

  const fullName = resume?.user?.fullName ?? resume?.name ?? 'Public Resume';
  const email = resume?.user?.email;
  const phone = resume?.user?.phone;
  const address = resume?.user?.address;
  const hasContactDetails = Boolean(email || phone || address);

  const publicPdfDocument = useMemo(
    () => (
      <PDFLayout name={fullName}>
        <View>
          <Text>{resume?.name ?? 'Public Resume'}</Text>
          {resume?.sections?.map((section) => (
            <Text key={section.title}>{section.title}</Text>
          ))}
        </View>
      </PDFLayout>
    ),
    [fullName, resume?.name, resume?.sections],
  );

  return (
    <Box sx={{ px: 2, py: 4 }}>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>{`${fullName} - Public Resume`}</title>
      </Helmet>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && error && (
        <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
          <Typography variant="h5">{error}</Typography>
        </Paper>
      )}

      {!isLoading && !error && resume && (
        <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
          <Stack spacing={2}>
            <Typography variant="h4">{resume.name}</Typography>
            <Typography variant="h6">{fullName}</Typography>

            {hasContactDetails && (
              <Stack
                spacing={0.5}
                data-testid="public-contact-section"
                aria-label="Public contact details"
              >
                {email && <Typography>{email}</Typography>}
                {phone && <Typography>{phone}</Typography>}
                {address && <Typography>{address}</Typography>}
              </Stack>
            )}

            <Box>
              <PDFDownloadLink
                document={publicPdfDocument}
                fileName={`${resume.name.replace(/\s+/g, '-').toLowerCase()}-public-resume.pdf`}
              >
                {({ loading }) => (loading ? 'Preparing Public Resume PDF...' : 'Download Public Resume PDF')}
              </PDFDownloadLink>
            </Box>
          </Stack>
        </Paper>
      )}
    </Box>
  );
}
