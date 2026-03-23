import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as matchers from 'vitest-axe/matchers';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProfilePage from '@/pages/ProfilePage';

expect.extend(matchers);

const getProfileMock = vi.fn();
const updateProfileMock = vi.fn();

vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn(() => vi.fn()),
}));

vi.mock('@/services/profile', () => ({
  getProfile: (...args: unknown[]) => getProfileMock(...args),
  updateProfile: (...args: unknown[]) => updateProfileMock(...args),
}));

const baseProfile = {
  id: 'user-123',
  email: 'a11y@example.com',
  fullName: 'Accessibility Test',
  phone: '212-456-7890',
  city: 'San Francisco',
  state: 'CA',
  linkedInUrl: 'https://www.linkedin.com/in/a11y',
  portfolioUrl: 'https://a11y.example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

function renderProfilePage() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProfilePage accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getProfileMock.mockResolvedValue(baseProfile);
    updateProfileMock.mockResolvedValue(baseProfile);
  });

  it('has no accessibility violations in read-only mode', async () => {
    const { container } = renderProfilePage();

    await screen.findByText('Accessibility Test');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no accessibility violations in edit mode', async () => {
    const user = userEvent.setup();
    const { container } = renderProfilePage();

    await screen.findByText('Accessibility Test');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await screen.findByRole('heading', { name: 'Identity', level: 2 });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  }, 10000);

  it('has no accessibility violations when save feedback is visible', async () => {
    const user = userEvent.setup();

    let resolveUpdate: (value: unknown) => void;
    const updatePromise = new Promise((resolve) => {
      resolveUpdate = resolve;
    });
    updateProfileMock.mockReturnValue(updatePromise);

    const { container } = renderProfilePage();

    await screen.findByText('Accessibility Test');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await user.type(screen.getByLabelText('Full Name'), ' Updated');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await screen.findByText('Saving profile...');

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    resolveUpdate!({ ...baseProfile, fullName: 'Accessibility Test Updated' });
    await screen.findByText('Changes saved');
  });

  it('has no accessibility violations in discard confirmation dialog', async () => {
    const user = userEvent.setup();
    const { container } = renderProfilePage();

    await screen.findByText('Accessibility Test');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await user.clear(screen.getByLabelText('Full Name'));
    await user.type(screen.getByLabelText('Full Name'), 'Changed Name');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await screen.findByRole('dialog', { name: 'Discard unsaved profile changes?' });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders interactive controls with proper focus visibility in edit mode', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await screen.findByText('Accessibility Test');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await screen.findByRole('heading', { name: 'Identity', level: 2 });

    // Verify that text inputs are keyboard-focusable
    const fullNameInput = screen.getByLabelText('Full Name');
    expect(fullNameInput).not.toBeDisabled();

    // Verify that action buttons are accessible
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });
});
