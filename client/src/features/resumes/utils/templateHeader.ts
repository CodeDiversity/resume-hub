import type { Job } from '@/services/jobs';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

export interface TemplateHeaderContact {
  key: 'email' | 'phone' | 'linkedin' | 'website' | 'location';
  text: string;
  href?: string;
}

export interface ResolvedTemplateHeader {
  displayName?: string;
  title?: string;
  company?: string;
  contacts: TemplateHeaderContact[];
}

interface ResolveTemplateHeaderOptions {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  job?: Job;
  header?: ResumeBuilderHeader;
}

function cleanHeaderValue(value?: string | null): string | undefined {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : undefined;
}

export function resolveTemplateHeader({
  name,
  email,
  phone,
  address,
  job,
  header,
}: ResolveTemplateHeaderOptions): ResolvedTemplateHeader {
  const useResumeHeader = header !== undefined;

  const displayName = useResumeHeader
    ? cleanHeaderValue(header?.headerDisplayName)
    : cleanHeaderValue(name);
  const title = useResumeHeader
    ? cleanHeaderValue(header?.headerTitle)
    : cleanHeaderValue(job?.title);
  const company = useResumeHeader ? undefined : cleanHeaderValue(job?.company);
  const resolvedEmail = useResumeHeader
    ? cleanHeaderValue(header?.headerEmail)
    : cleanHeaderValue(email);
  const resolvedPhone = useResumeHeader
    ? cleanHeaderValue(header?.headerPhone)
    : cleanHeaderValue(phone);
  const resolvedLinkedIn = useResumeHeader
    ? cleanHeaderValue(header?.headerLinkedIn)
    : undefined;
  const resolvedWebsite = useResumeHeader
    ? cleanHeaderValue(header?.headerWebsite)
    : undefined;
  const resolvedLocation = useResumeHeader
    ? cleanHeaderValue(header?.headerLocation)
    : cleanHeaderValue(address);

  const contacts: TemplateHeaderContact[] = [
    ...(resolvedEmail
      ? [{ key: 'email' as const, text: resolvedEmail, href: `mailto:${resolvedEmail}` }]
      : []),
    ...(resolvedPhone
      ? [{ key: 'phone' as const, text: resolvedPhone, href: `tel:${resolvedPhone}` }]
      : []),
    ...(resolvedLinkedIn
      ? [{ key: 'linkedin' as const, text: 'LinkedIn', href: resolvedLinkedIn }]
      : []),
    ...(resolvedWebsite
      ? [{ key: 'website' as const, text: 'Website', href: resolvedWebsite }]
      : []),
    ...(resolvedLocation
      ? [{ key: 'location' as const, text: resolvedLocation }]
      : []),
  ];

  return {
    displayName,
    title,
    company,
    contacts,
  };
}
