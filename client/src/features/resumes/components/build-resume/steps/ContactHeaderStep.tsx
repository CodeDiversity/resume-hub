import { useMemo, useState } from 'react';
import { Box, Skeleton, Stack, TextField, Typography } from '@mui/material';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

interface ContactHeaderStepProps {
  header: ResumeBuilderHeader;
  onHeaderChange: (header: Partial<ResumeBuilderHeader>) => void;
  isProfileLoading?: boolean;
}

type HeaderFieldKey = keyof ResumeBuilderHeader;

const EMAIL_ERROR = 'Enter a valid email';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanOptionalText(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatPhone(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  if (digits.length === 11 && digits.startsWith('1')) {
    const local = digits.slice(1);
    return `+1 (${local.slice(0, 3)}) ${local.slice(3, 6)}-${local.slice(6)}`;
  }

  return trimmed;
}

function canonicalizeUrl(url: URL) {
  const pathname = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '');
  return `${url.protocol}//${url.host}${pathname}${url.search}${url.hash}`;
}

function normalizeWebsite(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return trimmed;
    }
    return canonicalizeUrl(parsed);
  } catch {
    return trimmed;
  }
}

function normalizeLinkedIn(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const normalizedInput = trimmed
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/^linkedin\.com\/in\//i, '')
    .replace(/^www\.linkedin\.com\/in\//i, '')
    .replace(/^@/, '')
    .replace(/^\/+|\/+$/g, '');

  if (normalizedInput && !normalizedInput.includes('.') && !normalizedInput.includes('/')) {
    return `https://www.linkedin.com/in/${normalizedInput}`;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return trimmed;
    }

    const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (hostname === 'linkedin.com') {
      const path = parsed.pathname
        .replace(/^\/+/, '')
        .replace(/^in\/?/i, '')
        .replace(/\/+$/, '');
      if (path) {
        return `https://www.linkedin.com/in/${path}`;
      }
    }

    return canonicalizeUrl(parsed);
  } catch {
    return trimmed;
  }
}

export default function ContactHeaderStep({
  header,
  onHeaderChange,
  isProfileLoading = false,
}: ContactHeaderStepProps) {
  const [errors, setErrors] = useState<Partial<Record<HeaderFieldKey, string>>>({});

  const fieldValues = useMemo(
    () => ({
      headerDisplayName: header.headerDisplayName ?? '',
      headerTitle: header.headerTitle ?? '',
      headerEmail: header.headerEmail ?? '',
      headerPhone: header.headerPhone ?? '',
      headerLinkedIn: header.headerLinkedIn ?? '',
      headerWebsite: header.headerWebsite ?? '',
      headerLocation: header.headerLocation ?? '',
    }),
    [header],
  );

  const handleChange = (field: HeaderFieldKey, value: string) => {
    onHeaderChange({ [field]: value });
  };

  const handleBlur = (field: HeaderFieldKey, value: string) => {
    if (field === 'headerEmail') {
      const trimmed = value.trim();
      if (trimmed && !EMAIL_REGEX.test(trimmed)) {
        setErrors((previous) => ({ ...previous, headerEmail: EMAIL_ERROR }));
      } else {
        setErrors((previous) => ({ ...previous, headerEmail: undefined }));
        onHeaderChange({ headerEmail: cleanOptionalText(value) });
      }
      return;
    }

    if (field === 'headerPhone') {
      onHeaderChange({ headerPhone: formatPhone(value) });
      return;
    }

    if (field === 'headerLinkedIn') {
      onHeaderChange({ headerLinkedIn: normalizeLinkedIn(value) });
      return;
    }

    if (field === 'headerWebsite') {
      onHeaderChange({ headerWebsite: normalizeWebsite(value) });
      return;
    }

    onHeaderChange({ [field]: cleanOptionalText(value) });
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Contact Header
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Edit the contact information that appears in the rendered resume header for this resume only.
      </Typography>

      {isProfileLoading ? (
        <Stack spacing={2.5}>
          <Skeleton variant="text" width="30%" height={24} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
        </Stack>
      ) : (
        <Stack spacing={2.5}>
        <TextField
          label="Full Name"
          value={fieldValues.headerDisplayName}
          onChange={(event) => handleChange('headerDisplayName', event.target.value)}
          onBlur={(event) => handleBlur('headerDisplayName', event.target.value)}
          fullWidth
        />
        <TextField
          label="Professional Title (Optional)"
          value={fieldValues.headerTitle}
          onChange={(event) => handleChange('headerTitle', event.target.value)}
          onBlur={(event) => handleBlur('headerTitle', event.target.value)}
          helperText="Optional"
          fullWidth
        />
        <TextField
          label="Email"
          type="email"
          value={fieldValues.headerEmail}
          onChange={(event) => handleChange('headerEmail', event.target.value)}
          onBlur={(event) => handleBlur('headerEmail', event.target.value)}
          error={Boolean(errors.headerEmail)}
          helperText={errors.headerEmail}
          fullWidth
        />
        <TextField
          label="Phone (Optional)"
          value={fieldValues.headerPhone}
          onChange={(event) => handleChange('headerPhone', event.target.value)}
          onBlur={(event) => handleBlur('headerPhone', event.target.value)}
          helperText="Optional"
          fullWidth
        />
        <TextField
          label="LinkedIn (Optional)"
          value={fieldValues.headerLinkedIn}
          onChange={(event) => handleChange('headerLinkedIn', event.target.value)}
          onBlur={(event) => handleBlur('headerLinkedIn', event.target.value)}
          helperText="Optional"
          fullWidth
        />
        <TextField
          label="Website (Optional)"
          value={fieldValues.headerWebsite}
          onChange={(event) => handleChange('headerWebsite', event.target.value)}
          onBlur={(event) => handleBlur('headerWebsite', event.target.value)}
          helperText="Optional"
          fullWidth
        />
        <TextField
          label="Location (Optional)"
          value={fieldValues.headerLocation}
          onChange={(event) => handleChange('headerLocation', event.target.value)}
          onBlur={(event) => handleBlur('headerLocation', event.target.value)}
          helperText="Optional"
          fullWidth
        />
      </Stack>
      )}
    </Box>
  );
}
