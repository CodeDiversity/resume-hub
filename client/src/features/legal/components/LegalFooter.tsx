import { Box, Link as MuiLink, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

const footerLinks = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Service', to: '/terms' },
] as const

export default function LegalFooter() {
  return (
    <Box
      component="footer"
      sx={(theme) => ({
        mt: 4,
        borderTop: `1px solid ${theme.palette.semantic.action.selected}`,
        backgroundColor: 'semantic.surface.raised',
        color: 'semantic.text.muted',
      })}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1, sm: 2 }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{
          maxWidth: 1200,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 2.5 },
        }}
      >
        <Typography variant="body2" sx={{ color: 'semantic.text.muted' }}>
          Resume Hub legal information
        </Typography>

        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          aria-label="Legal links"
        >
          {footerLinks.map((link, index) => (
            <Box key={link.to} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5 }}>
              {index > 0 ? (
                <Typography component="span" aria-hidden sx={{ color: 'semantic.text.muted' }}>
                  |
                </Typography>
              ) : null}
              <MuiLink
                component={RouterLink}
                to={link.to}
                underline="hover"
                color="inherit"
                sx={(theme) => ({
                  fontWeight: 600,
                  textUnderlineOffset: 3,
                  borderRadius: 0.5,
                  '&:hover': {
                    color: 'semantic.text.strong',
                  },
                  '&.Mui-focusVisible': {
                    outline: `${theme.palette.semantic.action.focusRing} solid 3px`,
                    outlineOffset: 2,
                  },
                })}
              >
                {link.label}
              </MuiLink>
            </Box>
          ))}
        </Stack>
      </Stack>
    </Box>
  )
}
