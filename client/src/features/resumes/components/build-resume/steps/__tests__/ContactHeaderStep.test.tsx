import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import ContactHeaderStep from '@/features/resumes/components/build-resume/steps/ContactHeaderStep';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

const HEADER_FIELD_LABELS = [
  /full name/i,
  /professional title/i,
  /email/i,
  /phone/i,
  /linkedin/i,
  /website/i,
  /location/i,
] as const;

function TestHarness() {
  const [header, setHeader] = useState<ResumeBuilderHeader>({});

  return (
    <ContactHeaderStep
      header={header}
      onHeaderChange={(update) => {
        setHeader((previous) => ({ ...previous, ...update }));
      }}
    />
  );
}

function renderContactHeaderStep() {
  return render(<TestHarness />);
}

describe('ContactHeaderStep', () => {
  it('renders all 7 header fields', () => {
    renderContactHeaderStep();

    HEADER_FIELD_LABELS.forEach((label) => {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });
  });

  it('normalizes phone, LinkedIn, and website inputs on blur', async () => {
    const user = userEvent.setup();

    renderContactHeaderStep();

    await user.type(screen.getByLabelText(/phone/i), '5551234567');
    await user.tab();
    await waitFor(() => {
      expect(screen.getByLabelText(/phone/i)).toHaveValue('(555) 123-4567');
    });

    await user.type(screen.getByLabelText(/linkedin/i), 'linkedin.com/in/taylor');
    await user.tab();
    await waitFor(() => {
      expect(screen.getByLabelText(/linkedin/i)).toHaveValue(
        'https://www.linkedin.com/in/taylor',
      );
    });

    await user.type(screen.getByLabelText(/website/i), 'taylor.dev');
    await user.tab();
    await waitFor(() => {
      expect(screen.getByLabelText(/website/i)).toHaveValue('https://taylor.dev');
    });
  });

  it('shows validation feedback for an invalid email address', async () => {
    const user = userEvent.setup();

    renderContactHeaderStep();

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.tab();

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
  });
});
