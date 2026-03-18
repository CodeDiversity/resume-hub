import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Container,
  Stack,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Link as RouterLink } from 'react-router-dom'
import type { LegalSection } from '@/features/legal/content/privacyPolicyContent'

type LegalPageLayoutProps = {
  title: string
  intro: string
  lastUpdated: string
  sections: LegalSection[]
  backHref?: string
  backLabel?: string
}

const LegalPageLayout = ({
  title,
  intro,
  lastUpdated,
  sections,
  backHref = '/',
  backLabel = 'Back to home',
}: LegalPageLayoutProps) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'linear-gradient(180deg, #1f5fd6 0%, #6b2fd7 26%, var(--mui-palette-semantic-surface-canvas) 26%)',
      }}
    >
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 8, md: 12 } }}>
        <Stack spacing={4}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2,
            }}
          >
            <Chip
              label={`Last updated ${lastUpdated}`}
              sx={{
                fontWeight: 700,
                backgroundColor: alpha('#ffffff', 0.16),
                color: 'common.white',
                border: '1px solid',
                borderColor: alpha('#ffffff', 0.24),
              }}
            />
            <Button
              component={RouterLink}
              to={backHref}
              startIcon={<ArrowBackRoundedIcon />}
              variant="text"
              sx={{
                color: 'common.white',
                fontWeight: 700,
                '&:hover': {
                  backgroundColor: alpha('#ffffff', 0.12),
                },
              }}
            >
              {backLabel}
            </Button>
          </Box>

          <Box sx={{ maxWidth: 760 }}>
            <Typography
              component="h1"
              variant="h2"
              sx={{
                color: 'common.white',
                fontWeight: 800,
                mb: 2,
                lineHeight: 1.1,
              }}
            >
              {title}
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: alpha('#ffffff', 0.9),
                fontWeight: 400,
                lineHeight: 1.6,
              }}
            >
              {intro}
            </Typography>
          </Box>

          <Box
            sx={{
              borderRadius: { xs: 4, md: 6 },
              px: { xs: 2.5, md: 4 },
              py: { xs: 3, md: 4 },
              backgroundColor: 'semantic.surface.raised',
              boxShadow: `0 24px 48px ${alpha('#0d1b2a', 0.12)}`,
              border: `1px solid ${alpha('#0059d6', 0.12)}`,
            }}
          >
            <Stack spacing={2}>
              {sections.map((section, index) => (
                <Accordion
                  key={section.id}
                  defaultExpanded={index === 0}
                  disableGutters
                  sx={{
                    backgroundColor: index === 0 ? 'semantic.surface.canvas' : 'semantic.surface.raised',
                    borderRadius: 3,
                    border: `1px solid ${alpha('#0059d6', 0.14)}`,
                    boxShadow: 'none',
                    overflow: 'hidden',
                    '&:before': {
                      display: 'none',
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreRoundedIcon sx={{ color: 'semantic.action.primary' }} />}
                    aria-controls={`${section.id}-content`}
                    id={`${section.id}-header`}
                    sx={{
                      px: { xs: 2, md: 3 },
                      py: 1,
                      '& .MuiAccordionSummary-content': {
                        my: 1.5,
                      },
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ color: 'semantic.text.strong', fontWeight: 700 }}>
                        {section.heading}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'semantic.text.muted', mt: 0.5, maxWidth: 720 }}>
                        {section.summary}
                      </Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: { xs: 2, md: 3 }, pb: 3 }}>
                    <Stack spacing={2}>
                      {section.body.map((paragraph) => (
                        <Typography key={paragraph} variant="body1" sx={{ color: 'semantic.text.strong', lineHeight: 1.8 }}>
                          {paragraph}
                        </Typography>
                      ))}
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  )
}

export default LegalPageLayout
