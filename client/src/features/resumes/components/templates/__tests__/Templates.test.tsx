import type { ComponentType } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ClassicHtml } from '@/features/resumes/components/templates/ClassicTemplate/ClassicHtml';
import { MinimalHtml } from '@/features/resumes/components/templates/MinimalTemplate/MinimalHtml';
import { ModernHtml } from '@/features/resumes/components/templates/ModernTemplate/ModernHtml';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';

const templateCases = [
  ['ClassicHtml', ClassicHtml],
  ['ModernHtml', ModernHtml],
  ['MinimalHtml', MinimalHtml],
] as const;

const baseProps: TemplateProps = {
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
  header: {
    headerDisplayName: 'Taylor Jones',
    headerTitle: 'Senior Product Designer',
    headerEmail: 'taylor@example.com',
    headerPhone: '(555) 123-4567',
    headerLinkedIn: 'https://www.linkedin.com/in/taylor-jones',
    headerWebsite: 'https://taylorjones.dev',
    headerLocation: 'Brooklyn, NY',
  },
};

function renderTemplate(
  TemplateComponent: ComponentType<TemplateProps>,
  overrides: Partial<TemplateProps> = {},
) {
  const props = {
    ...baseProps,
    ...overrides,
  } satisfies TemplateProps;

  return render(<TemplateComponent {...props} />);
}

describe('Resume templates header rendering', () => {
  describe.each(templateCases)('%s', (_name, TemplateComponent) => {
    it('renders headerDisplayName instead of fallback metadata', () => {
      renderTemplate(TemplateComponent);

      expect(
        screen.getByRole('heading', { name: /taylor jones/i }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Internal Resume Name')).not.toBeInTheDocument();
      expect(screen.getByText('Senior Product Designer')).toBeInTheDocument();
    });

    it('hides blank contact links while keeping populated header links', () => {
      renderTemplate(TemplateComponent, {
        name: 'Taylor Jones',
        email: '',
        phone: '',
        address: '',
        header: {
          headerDisplayName: 'Taylor Jones',
          headerEmail: 'taylor@example.com',
          headerPhone: null,
          headerLinkedIn: '',
          headerWebsite: null,
          headerLocation: 'Brooklyn, NY',
        },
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

    it('renders clickable LinkedIn and website links', async () => {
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
