import { Box, Divider, Grid, Stack, Typography, Chip, Tooltip } from '@mui/material';
import {
  AccountCircle as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  LinkedIn as LinkedInIcon,
  Language as LanguageIcon,
  ErrorOutline as IncompleteIcon,
} from '@mui/icons-material';
import type { Profile } from '@/services/profile';

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  isUrl?: boolean;
  isPrimary?: boolean;
  fieldName?: string;
}

function InfoItem({ icon, label, value, isUrl, isPrimary, fieldName }: InfoItemProps) {
  const hasValue = Boolean(value && value.trim());

  return (
    <Box>
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Box sx={{ color: isPrimary && !hasValue ? 'warning.main' : 'text.secondary', mt: 0.5 }}>{icon}</Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25, fontWeight: 500 }}>
            {label}
          </Typography>
          {hasValue ? (
            isUrl ? (
              <Typography
                component="a"
                href={value!}
                target="_blank"
                rel="noopener noreferrer"
                variant={isPrimary ? "h6" : "body1"}
                sx={{
                  color: 'primary.main',
                  textDecoration: 'none',
                  fontWeight: isPrimary ? 600 : 400,
                  '&:hover': { textDecoration: 'underline' },
                  wordBreak: 'break-all',
                }}
              >
                {value}
              </Typography>
            ) : (
              <Typography
                variant={isPrimary ? "h6" : "body1"}
                component={isPrimary ? "p" : undefined}
                sx={{ fontWeight: isPrimary ? 600 : 400 }}
              >
                {value}
              </Typography>
            )
          ) : isPrimary ? (
            <Tooltip title={`Complete your profile by adding your ${fieldName || label.toLowerCase()}`}>
              <Chip
                icon={<IncompleteIcon sx={{ fontSize: '1rem !important' }} />}
                label={`Add your ${fieldName || label.toLowerCase()}`}
                size="small"
                color="warning"
                variant="outlined"
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  borderStyle: 'dashed',
                  cursor: 'help'
                }}
              />
            </Tooltip>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
              — Not provided
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

interface ProfileSectionProps {
  title: string;
  id: string;
  children: React.ReactNode;
}

function ProfileSection({ title, id, children }: ProfileSectionProps) {
  return (
    <Box component="section" aria-labelledby={`profile-${id}-heading`}>
      <Typography
        id={`profile-${id}-heading`}
        variant="subtitle2"
        component="h2"
        sx={{ fontWeight: 700, mb: 2.5, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1.5, fontSize: '0.7rem' }}
      >
        {title}
      </Typography>
      <Stack spacing={3}>{children}</Stack>
    </Box>
  );
}

interface ProfileReadOnlyViewProps {
  profile: Profile;
}

export default function ProfileReadOnlyView({ profile }: ProfileReadOnlyViewProps) {
  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={{ xs: 12, md: 7 }}>
        <ProfileSection title="Identity" id="identity">
          <InfoItem
            icon={<PersonIcon />}
            label="Full Name"
            value={profile.fullName}
            isPrimary
            fieldName="name"
          />
          <InfoItem
            icon={<EmailIcon />}
            label="Email Address"
            value={profile.email}
            isPrimary
          />
          <InfoItem
            icon={<PhoneIcon />}
            label="Phone Number"
            value={profile.phone}
            isPrimary
            fieldName="phone"
          />
        </ProfileSection>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <Stack spacing={5}>
          <ProfileSection title="Location" id="location">
            <InfoItem
              icon={<LocationOnIcon />}
              label="Current Address"
              value={[profile.city, profile.state].filter(Boolean).join(', ')}
            />
          </ProfileSection>

          <Divider />

          <ProfileSection title="Professional Links" id="links">
            <InfoItem
              icon={<LinkedInIcon />}
              label="LinkedIn Profile"
              value={profile.linkedInUrl}
              isUrl
            />
            <InfoItem
              icon={<LanguageIcon />}
              label="Portfolio / Website"
              value={profile.portfolioUrl}
              isUrl
            />
          </ProfileSection>
        </Stack>
      </Grid>
    </Grid>
  );
}
