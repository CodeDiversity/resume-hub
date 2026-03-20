import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { showSnackbar } from '@/features/ui/uiSlice';
import ProfilePage from '@/pages/ProfilePage';

const dispatchMock = vi.fn();
const getProfileMock = vi.fn();
const updateProfileMock = vi.fn();

vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn(() => dispatchMock),
}));

vi.mock('@/services/profile', () => ({
  getProfile: (...args: unknown[]) => getProfileMock(...args),
  updateProfile: (...args: unknown[]) => updateProfileMock(...args),
}));

const baseProfile = {
  id: 'user-123',
  email: 'person@example.com',
  fullName: 'Taylor Person',
  phone: '212-456-7890',
  city: 'San Francisco',
  state: 'CA',
  linkedInUrl: 'https://www.linkedin.com/in/taylor',
  portfolioUrl: 'https://portfolio.example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

function renderProfilePage() {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderProfilePageWithNavigation() {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route
          path="/profile"
          element={
            <>
              <Link to="/dashboard">Go to dashboard</Link>
              <ProfilePage />
            </>
          }
        />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderProfilePageWithHashNavigation() {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route
          path="/profile"
          element={
            <>
              <a href="#details">Jump to details</a>
              <ProfilePage />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getProfileMock.mockResolvedValue(baseProfile);
    updateProfileMock.mockResolvedValue(baseProfile);
  });

  it('shows skeleton loading state', async () => {
    let resolveProfile: (value: unknown) => void;
    const profilePromise = new Promise((resolve) => {
      resolveProfile = resolve;
    });
    getProfileMock.mockReturnValue(profilePromise);

    renderProfilePage();

    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);

    resolveProfile!(baseProfile);
    await screen.findByText('Taylor Person');
  });

  it('shows error state with retry button', async () => {
    getProfileMock.mockRejectedValueOnce(new Error('Network Error'));
    renderProfilePage();

    expect(await screen.findByText('Network Error')).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: 'Retry' });
    expect(retryButton).toBeInTheDocument();

    getProfileMock.mockResolvedValueOnce(baseProfile);
    const user = userEvent.setup();
    await user.click(retryButton);

    expect(await screen.findByText('Taylor Person')).toBeInTheDocument();
  });

  it('shows profile not found state with retry button', async () => {
    getProfileMock.mockResolvedValueOnce(null);
    renderProfilePage();

    expect(await screen.findByText('Profile not found')).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: 'Retry' });
    expect(retryButton).toBeInTheDocument();

    getProfileMock.mockResolvedValueOnce(baseProfile);
    const user = userEvent.setup();
    await user.click(retryButton);

    expect(await screen.findByText('Taylor Person')).toBeInTheDocument();
  });

  it('renders profile values in read-only mode by default', async () => {
    renderProfilePage();

    expect(await screen.findByText('Taylor Person')).toBeInTheDocument();
    await waitFor(() => {
      expect(getProfileMock).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText('person@example.com')).toBeInTheDocument();
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Profile' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save Changes' })).not.toBeInTheDocument();
  });

  it('blocks save and shows field error for invalid LinkedIn URL', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    const linkedInInput = screen.getByLabelText('LinkedIn URL');
    await user.clear(linkedInInput);
    await user.type(linkedInInput, 'not a url');
    await user.tab();
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Invalid URL format')).toBeInTheDocument();
    expect(updateProfileMock).not.toHaveBeenCalled();
  });

  it('normalizes URLs and shows inline + snackbar success on save', async () => {
    const user = userEvent.setup();

    updateProfileMock.mockResolvedValue({
      ...baseProfile,
      linkedInUrl: 'https://www.linkedin.com/in/new-handle',
      portfolioUrl: 'https://example.dev',
    });

    renderProfilePage();
    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await user.clear(screen.getByLabelText('LinkedIn URL'));
    await user.type(screen.getByLabelText('LinkedIn URL'), 'linkedin.com/in/new-handle');
    await user.clear(screen.getByLabelText('Portfolio URL'));
    await user.type(screen.getByLabelText('Portfolio URL'), 'example.dev');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(updateProfileMock).toHaveBeenCalledWith(
        expect.objectContaining({
          linkedInUrl: 'https://linkedin.com/in/new-handle',
          portfolioUrl: 'https://example.dev',
        }),
      );
    });

    expect(await screen.findByText('Profile saved successfully')).toBeInTheDocument();
    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message: 'Profile updated successfully',
        severity: 'success',
      }),
    );
  });

  it('updates and saves city and state', async () => {
    const user = userEvent.setup();

    updateProfileMock.mockResolvedValue({
      ...baseProfile,
      city: 'Los Angeles',
      state: 'CA',
    });

    renderProfilePage();
    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await user.clear(screen.getByLabelText('City'));
    await user.type(screen.getByLabelText('City'), 'Los Angeles');
    await user.clear(screen.getByLabelText('State'));
    await user.type(screen.getByLabelText('State'), 'CA');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(updateProfileMock).toHaveBeenCalledWith(
        expect.objectContaining({
          city: 'Los Angeles',
          state: 'CA',
        }),
      );
    });

    expect(await screen.findByText('Profile saved successfully')).toBeInTheDocument();
    expect(screen.getByText('Los Angeles, CA')).toBeInTheDocument();
  });

  it('asks for discard confirmation when canceling dirty edits', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.clear(screen.getByLabelText('Full Name'));
    await user.type(screen.getByLabelText('Full Name'), 'Changed Name');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      await screen.findByRole('dialog', { name: 'Discard unsaved profile changes?' }),
    ).toBeInTheDocument();
  });

  it('shows discard confirmation before in-app navigation and proceeds on discard', async () => {
    const user = userEvent.setup();
    renderProfilePageWithNavigation();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.clear(screen.getByLabelText('Full Name'));
    await user.type(screen.getByLabelText('Full Name'), 'Changed Name');

    await user.click(screen.getByRole('link', { name: 'Go to dashboard' }));

    expect(
      await screen.findByRole('dialog', { name: 'Discard unsaved profile changes?' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Discard' }));
    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument();
  });

  it('keeps user on profile with unsaved values when in-app discard is canceled', async () => {
    const user = userEvent.setup();
    renderProfilePageWithNavigation();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.clear(screen.getByLabelText('Full Name'));
    await user.type(screen.getByLabelText('Full Name'), 'Changed Name');

    await user.click(screen.getByRole('link', { name: 'Go to dashboard' }));
    expect(
      await screen.findByRole('dialog', { name: 'Discard unsaved profile changes?' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    await waitForElementToBeRemoved(() =>
      screen.queryByRole('dialog', { name: 'Discard unsaved profile changes?' }),
    );

    expect(screen.getByLabelText('Full Name')).toHaveValue('Changed Name');
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
    expect(screen.queryByText('Dashboard Page')).not.toBeInTheDocument();
  });

  it('does not intercept same-path hash navigation while editing', async () => {
    const user = userEvent.setup();
    renderProfilePageWithHashNavigation();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.clear(screen.getByLabelText('Full Name'));
    await user.type(screen.getByLabelText('Full Name'), 'Changed Name');

    await user.click(screen.getByRole('link', { name: 'Jump to details' }));

    expect(screen.queryByRole('dialog', { name: 'Discard unsaved profile changes?' })).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#details');
  });

  it('shows section headers as semantic headings in edit mode', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    // Section headers should be rendered as h2 elements for accessibility
    expect(screen.getByRole('heading', { name: 'Identity', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Location', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Professional Links', level: 2 })).toBeInTheDocument();
  });

  it('shows "Unsaved changes" hint when a field is typed in', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText('Full Name');
    await user.type(nameInput, '!');

    expect(await screen.findByText('Unsaved changes')).toBeInTheDocument();
  });

  it('shows status transitions (Saving -> Saved) during the save process', async () => {
    const user = userEvent.setup();

    let resolveUpdate: (value: unknown) => void;
    const updatePromise = new Promise((resolve) => {
      resolveUpdate = resolve;
    });
    updateProfileMock.mockReturnValue(updatePromise);

    renderProfilePage();
    await screen.findByText('Taylor Person');
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    await user.type(screen.getByLabelText('Full Name'), ' New');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Saving profile...')).toBeInTheDocument();

    resolveUpdate!({ ...baseProfile, fullName: 'Taylor Person New' });

    expect(await screen.findByText('Changes saved')).toBeInTheDocument();
    expect(screen.queryByText('Saving profile...')).not.toBeInTheDocument();
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
  });
});
