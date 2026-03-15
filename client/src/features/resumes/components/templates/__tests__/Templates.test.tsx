import type { ComponentType } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import ClassicHtml from '@/features/resumes/components/templates/ClassicHtml';
import MinimalHtml from '@/features/resumes/components/templates/MinimalHtml';
import ModernHtml from '@/features/resumes/components/templates/ModernHtml';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';

type HeaderTemplateProps = TemplateProps & {
  headerDisplayName?: string | null;
  headerTitle?: string | null;
  headerEmail?: string | null;
  headerPhone?: string | null;
  headerLinkedIn?: string | null;
  headerWebsite?: string | null;
  headerLocation?: string | null;
};

const templateCases = [
  ['ClassicHtml', ClassicHtml],
  ['ModernHtml', ModernHtml],
  ['MinimalHtml', MinimalHtml],
] as const;

const baseProps: HeaderTemplateProps = {
  name: 'Internal Resume Name',
  email: 'fallback@example.com',
  phone: '555-999-0000',
  address: 'New York, NY',
  visibleSections: [],
  sectionBullets: new Map(),
  workHistory: [],
  skills: [],
  projects: [],
  education: [],
  training: [],
  themeColor: '#2563eb',
  fontFamily: 'Inter',
  headerDisplayName: 'Taylor Jones',
  headerTitle: 'Senior Product Designer',
  headerEmail: 'taylor@example.com',
  headerPhone: '(555) 123-4567',
  headerLinkedIn: 'https://www.linkedin.com/in/taylor-jones',
  headerWebsite: 'https://taylorjones.dev',
  headerLocation: 'Brooklyn, NY',
};

function renderTemplate(
  TemplateComponent: ComponentType<TemplateProps>,
  overrides: Partial<HeaderTemplateProps> = {},
) {
  const props = {
    ...baseProps,
    ...overrides,
  } satisfies HeaderTemplateProps;

  return render(<TemplateComponent {...(props as TemplateProps)} />);
}

describe('Resume templates header scaffolds', () => {
  describe.each(templateCases)('%s', (_name, TemplateComponent) => {
    it.fails('renders headerDisplayName instead of fallback metadata', () => {
      renderTemplate(TemplateComponent);

      expect(
        screen.getByRole('heading', { name: /taylor jones/i }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Internal Resume Name')).not.toBeInTheDocument();
      expect(screen.getByText('Senior Product Designer')).toBeInTheDocument();
    });

    it.fails('hides blank contact links while keeping populated header links', () => {
      renderTemplate(TemplateComponent, {
        name: 'Taylor Jones',
        email: '',
        phone: '',
        address: '',
        headerDisplayName: 'Taylor Jones',
        headerEmail: 'taylor@example.com',
        headerPhone: null,
        headerLinkedIn: '',
        headerWebsite: null,
        headerLocation: 'Brooklyn, NY',
      });

      const contactLinks = screen.getAllByRole('link');
      expect(contactLinks).toHaveLength(1);
      expect(contactLinks[0]).toHaveAttribute('href', 'mailto:taylor@example.com');
      expect(
        screen.queryByRole('link', { name: /linkedin/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: /website/i }),
      ).not.toBeInTheDocument();
    });

    it.fails('renders clickable LinkedIn and website links', async () => {
      const user = userEvent.setup();

      renderTemplate(TemplateComponent, {
        name: 'Taylor Jones',
        email: '',
        phone: '',
        address: '',
      });

      const linkedInLink = screen.getByRole('link', { name: /linkedin/i });
      const websiteLink = screen.getByRole('link', { name: /website/i });

      await user.click(linkedInLink);
      await user.click(websiteLink);

      expect(linkedInLink).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/taylor-jones',
      );
      expect(websiteLink).toHaveAttribute('href', 'https://taylorjones.dev');
    });
  });
});
