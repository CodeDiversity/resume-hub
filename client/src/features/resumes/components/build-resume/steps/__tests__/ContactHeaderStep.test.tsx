import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

const HEADER_FIELD_LABELS = [
  /full name/i,
  /professional title/i,
  /email/i,
  /phone/i,
  /linkedin/i,
  /website/i,
  /location/i,
] as const;

function renderContactHeaderStepScaffold() {
  return render(
    <section aria-label="Contact Header">
      <p>ContactHeaderStep scaffold pending implementation in 87-01.</p>
    </section>,
  );
}

describe('ContactHeaderStep', () => {
  it.fails('renders all 7 header fields', () => {
    renderContactHeaderStepScaffold();

    HEADER_FIELD_LABELS.forEach((label) => {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });
  });

  it.fails('normalizes phone, LinkedIn, and website inputs on blur', async () => {
    const user = userEvent.setup();

    renderContactHeaderStepScaffold();

    await user.type(screen.getByLabelText(/phone/i), '5551234567');
    await user.tab();
    expect(screen.getByLabelText(/phone/i)).toHaveValue('(555) 123-4567');

    await user.type(screen.getByLabelText(/linkedin/i), 'linkedin.com/in/taylor');
    await user.tab();
    expect(screen.getByLabelText(/linkedin/i)).toHaveValue(
      'https://www.linkedin.com/in/taylor',
    );

    await user.type(screen.getByLabelText(/website/i), 'taylor.dev');
    await user.tab();
    expect(screen.getByLabelText(/website/i)).toHaveValue('https://taylor.dev');
  });

  it.fails('shows validation feedback for an invalid email address', async () => {
    const user = userEvent.setup();

    renderContactHeaderStepScaffold();

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.tab();

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
  });
});
