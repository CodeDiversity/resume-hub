import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { showSnackbar } from '@/features/ui/uiSlice';
import SettingsPage from '@/pages/SettingsPage';

const dispatchMock = vi.fn();
const updateEmailMock = vi.fn();
const setUserMock = vi.fn();

vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn(() => dispatchMock),
  useAppSelector: vi.fn((selector: (state: { auth: { user: { id: string; email: string } | null } }) => unknown) =>
    selector({ auth: { user: { id: 'user-123', email: 'person@example.com' } } }),
  ),
}));

vi.mock('@/services/settings', () => ({
  updateEmail: (...args: unknown[]) => updateEmailMock(...args),
}));

vi.mock('@/features/auth/authSlice', () => ({
  setUser: (...args: unknown[]) => setUserMock(...args),
}));

function renderSettingsPage() {
  render(
    <MemoryRouter initialEntries={['/settings']}>
      <Routes>
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderSettingsPageWithNavigation() {
  render(
    <MemoryRouter initialEntries={['/settings']}>
      <Routes>
        <Route
          path="/settings"
          element={
            <>
              <Link to="/dashboard">Go to dashboard</Link>
              <SettingsPage />
            </>
          }
        />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    updateEmailMock.mockReset();
    setUserMock.mockReset();
  });

  it('renders email form with current email displayed', async () => {
    renderSettingsPage();

    expect(await screen.findByText('Account Settings')).toBeInTheDocument();
    expect(screen.getByText('Change Email')).toBeInTheDocument();
    expect(screen.getByText('Current email: person@example.com')).toBeInTheDocument();
    expect(screen.getByLabelText('New Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Current Password')).toBeInTheDocument();
  });

  it('shows field errors for empty required fields', async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    expect(await screen.findByText('New email is required')).toBeInTheDocument();
    expect(screen.getByText('Current password is required')).toBeInTheDocument();
    expect(updateEmailMock).not.toHaveBeenCalled();
  });

  it('shows field error for invalid email format', async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    expect(await screen.findByText('Please enter a valid email address')).toBeInTheDocument();
    expect(updateEmailMock).not.toHaveBeenCalled();
  });

  it('shows field error for short password', async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'new@example.com');
    await user.type(screen.getByLabelText('Current Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(updateEmailMock).not.toHaveBeenCalled();
  });

  it('calls API, shows success, and dispatches auth refresh on successful email change', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockResolvedValue({
      id: 'user-123',
      email: 'newemail@example.com',
    });

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getByLabelText('Current Password'), 'Password1');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalledWith({
        newEmail: 'newemail@example.com',
        currentPassword: 'Password1',
      });
    });

    expect(setUserMock).toHaveBeenCalledWith({
      id: 'user-123',
      email: 'newemail@example.com',
    });

    expect(await screen.findByText('Email updated successfully')).toBeInTheDocument();
    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message: 'Email updated successfully',
        severity: 'success',
      }),
    );

    // Form should be cleared after success
    expect(screen.getByLabelText('New Email')).toHaveValue('');
    expect(screen.getByLabelText('Current Password')).toHaveValue('');
  });

  it('preserves form values on API error for retry', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockRejectedValue(new Error('Current password is incorrect'));

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getByLabelText('Current Password'), 'WrongPassword1');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalled();
    });

    // Form values should be preserved for retry
    expect(screen.getByLabelText('New Email')).toHaveValue('newemail@example.com');
    expect(screen.getByLabelText('Current Password')).toHaveValue('WrongPassword1');
  });

  it('shows field-level error for incorrect password', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockRejectedValue(new Error('Current password is incorrect'));

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getByLabelText('Current Password'), 'WrongPassword1');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalled();
    });

    // Should show field-level error
    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
  });

  it('shows snackbar error for non-field API errors', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockRejectedValue(new Error('Server error'));

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getByLabelText('Current Password'), 'Password1');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalled();
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message: 'Server error',
        severity: 'error',
      }),
    );
  });

  it('shows discard confirmation before in-app navigation when form is dirty', async () => {
    const user = userEvent.setup();
    renderSettingsPageWithNavigation();

    await screen.findByText('Account Settings');

    // Enter some values to make form dirty
    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');

    // Try to navigate away
    await user.click(screen.getByRole('link', { name: 'Go to dashboard' }));

    expect(
      await screen.findByRole('dialog', { name: 'Discard unsaved changes?' }),
    ).toBeInTheDocument();
  });

  it('proceeds with navigation after discard', async () => {
    const user = userEvent.setup();
    renderSettingsPageWithNavigation();

    await screen.findByText('Account Settings');

    // Enter some values to make form dirty
    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');

    // Try to navigate away
    await user.click(screen.getByRole('link', { name: 'Go to dashboard' }));

    // Discard changes
    await user.click(screen.getByRole('button', { name: 'Discard' }));

    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument();
  });

  it('keeps form values when discard is canceled', async () => {
    const user = userEvent.setup();
    renderSettingsPageWithNavigation();

    await screen.findByText('Account Settings');

    // Enter some values to make form dirty
    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');

    // Try to navigate away
    await user.click(screen.getByRole('link', { name: 'Go to dashboard' }));

    // Cancel discard
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));

    // Form values should be preserved
    expect(screen.getByLabelText('New Email')).toHaveValue('newemail@example.com');
    expect(screen.queryByText('Dashboard Page')).not.toBeInTheDocument();
  });
});
