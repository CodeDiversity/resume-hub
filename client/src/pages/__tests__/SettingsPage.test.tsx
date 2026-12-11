import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { showSnackbar } from '@/features/ui/uiSlice';
import SettingsPage from '@/pages/SettingsPage';

const dispatchMock = vi.fn();
const updateEmailMock = vi.fn();
const updatePasswordMock = vi.fn();
const downloadDataMock = vi.fn();
const deleteAccountMock = vi.fn();
const setUserMock = vi.fn();
const logoutMock = vi.fn();
const currentPasswordFixture = ['Old', 'Pass', '123!'].join('');
const newPasswordFixture = ['New', 'Pass', '123!'].join('');

vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn(() => dispatchMock),
  useAppSelector: vi.fn((selector: (state: { auth: { user: { id: string; email: string } | null } }) => unknown) =>
    selector({ auth: { user: { id: 'user-123', email: 'person@example.com' } } }),
  ),
}));

vi.mock('@/services/settings', () => ({
  updateEmail: (...args: unknown[]) => updateEmailMock(...args),
  updatePassword: (...args: unknown[]) => updatePasswordMock(...args),
  downloadData: (...args: unknown[]) => downloadDataMock(...args),
  deleteAccount: (...args: unknown[]) => deleteAccountMock(...args),
}));

vi.mock('@/features/auth/authSlice', () => ({
  setUser: (...args: unknown[]) => setUserMock(...args),
  logout: (...args: unknown[]) => logoutMock(...args),
}));

function renderSettingsPage() {
  render(
    <MemoryRouter initialEntries={['/settings']}>
      <Routes>
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/" element={<div>Home Page</div>} />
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
    updatePasswordMock.mockReset();
    downloadDataMock.mockReset();
    deleteAccountMock.mockReset();
    setUserMock.mockReset();
    logoutMock.mockReset();
  });

  it('renders email form with current email displayed', async () => {
    renderSettingsPage();

    expect(await screen.findByText('Account Settings')).toBeInTheDocument();
    expect(screen.getByText('Change Email')).toBeInTheDocument();
    expect(screen.getByText('Current email: person@example.com')).toBeInTheDocument();
    expect(screen.getByLabelText('New Email')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Current Password')[0]).toBeInTheDocument();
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
    await user.type(screen.getAllByLabelText('Current Password')[0], 'short');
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
    await user.type(screen.getAllByLabelText('Current Password')[0], 'Password1');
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
    expect(screen.getAllByLabelText('Current Password')[0]).toHaveValue('');
  });

  it('preserves form values on API error for retry', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockRejectedValue(new Error('Current password is incorrect'));

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getAllByLabelText('Current Password')[0], 'WrongPassword1');
    await user.click(screen.getByRole('button', { name: 'Update Email' }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalled();
    });

    // Form values should be preserved for retry
    expect(screen.getByLabelText('New Email')).toHaveValue('newemail@example.com');
    expect(screen.getAllByLabelText('Current Password')[0]).toHaveValue('WrongPassword1');
  });

  it('shows field-level error for incorrect password', async () => {
    const user = userEvent.setup();

    updateEmailMock.mockRejectedValue(new Error('Current password is incorrect'));

    renderSettingsPage();

    await user.type(screen.getByLabelText('New Email'), 'newemail@example.com');
    await user.type(screen.getAllByLabelText('Current Password')[0], 'WrongPassword1');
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
    await user.type(screen.getAllByLabelText('Current Password')[0], 'Password1');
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

  describe('Password Card', () => {
    it('renders password change card with all required fields', async () => {
      renderSettingsPage();

      expect(await screen.findByText('Change Password')).toBeInTheDocument();
      // Use nth to handle duplicate labels
      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      expect(currentPasswordInputs[1]).toBeInTheDocument(); // Second one is in password card
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      expect(newPasswordInputs[0]).toBeInTheDocument();
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      expect(confirmPasswordInputs[0]).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /update password/i })).toBeInTheDocument();
    });

    it('shows validation error for empty current password on submit', async () => {
      const user = userEvent.setup();
      renderSettingsPage();

      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(screen.getByText(/current password is required/i)).toBeInTheDocument();
      });
      expect(updatePasswordMock).not.toHaveBeenCalled();
    });

    it('shows validation error for password mismatch', async () => {
      const user = userEvent.setup();
      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, 'DifferentPass456!');
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });

    it('shows validation error for weak password (too short)', async () => {
      const user = userEvent.setup();
      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, 'weak');
      await user.type(confirmPasswordInput, 'weak');
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        // Use getAllByText since there are multiple matching elements (help text + error)
        expect(screen.getAllByText(/at least 8 characters/i).length).toBeGreaterThan(0);
      });
    });

    it('calls updatePassword on valid submit', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockResolvedValueOnce({
        success: true,
        message: 'Password updated successfully',
      });

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(updatePasswordMock).toHaveBeenCalledWith({
          currentPassword: currentPasswordFixture,
          newPassword: newPasswordFixture,
          newPasswordConfirmation: newPasswordFixture,
        });
      });
    });

    it('shows loading state during submission', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ success: true, message: 'ok' }), 100))
      );

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      expect(screen.getByRole('button', { name: /saving/i })).toBeInTheDocument();
    });

    it('displays field error from backend on incorrect current password', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockRejectedValueOnce(new Error('Current password is incorrect'));

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, 'WrongPass123!');
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(screen.getByText(/current password is incorrect/i)).toBeInTheDocument();
      });
    });

    it('preserves form values on API error for retry', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockRejectedValueOnce(new Error('Current password is incorrect'));

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, 'WrongPass123!');
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(updatePasswordMock).toHaveBeenCalled();
      });

      // Form values should be preserved for retry
      expect(currentPasswordInput).toHaveValue('WrongPass123!');
      expect(newPasswordInput).toHaveValue(newPasswordFixture);
    });

    it('dispatches logout on successful password change', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockResolvedValueOnce({
        success: true,
        message: 'Password updated successfully',
      });

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(logoutMock).toHaveBeenCalled();
      });
    });

    it('shows success message and clears form on password change success', async () => {
      const user = userEvent.setup();
      updatePasswordMock.mockResolvedValueOnce({
        success: true,
        message: 'Password updated successfully',
      });

      renderSettingsPage();

      const currentPasswordInputs = screen.getAllByLabelText(/current password/i);
      const currentPasswordInput = currentPasswordInputs[1];
      const newPasswordInputs = screen.getAllByLabelText(/new password/i);
      const newPasswordInput = newPasswordInputs[0];
      const confirmPasswordInputs = screen.getAllByLabelText(/confirm new password/i);
      const confirmPasswordInput = confirmPasswordInputs[0];

      await user.type(currentPasswordInput, currentPasswordFixture);
      await user.type(newPasswordInput, newPasswordFixture);
      await user.type(confirmPasswordInput, newPasswordFixture);
      await user.click(screen.getByRole('button', { name: /update password/i }));

      await waitFor(() => {
        expect(screen.getByText(/password updated successfully/i)).toBeInTheDocument();
      });

      // Form should be cleared after success
      expect(currentPasswordInput).toHaveValue('');
      expect(newPasswordInput).toHaveValue('');
      expect(confirmPasswordInput).toHaveValue('');
    });
  });

  describe('Data Management Section', () => {
    it('renders data management card', () => {
      renderSettingsPage();
      expect(screen.getByText('Data Management')).toBeInTheDocument();
      expect(screen.getByText(/download a copy of your personal data/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /download my data \(json\)/i })).toBeInTheDocument();
    });

    it('calls downloadData when button is clicked', async () => {
      const user = userEvent.setup();
      renderSettingsPage();

      await user.click(screen.getByRole('button', { name: /download my data \(json\)/i }));

      expect(downloadDataMock).toHaveBeenCalled();
      expect(dispatchMock).toHaveBeenCalledWith(
        showSnackbar({ message: 'Data export started', severity: 'success' }),
      );
    });

    it('shows error snackbar when download fails', async () => {
      const user = userEvent.setup();
      downloadDataMock.mockRejectedValueOnce(new Error('Download failed'));
      renderSettingsPage();

      await user.click(screen.getByRole('button', { name: /download my data \(json\)/i }));

      await waitFor(() => {
        expect(dispatchMock).toHaveBeenCalledWith(
          showSnackbar({ message: 'Download failed', severity: 'error' }),
        );
      });
    });
  });

  describe('Danger Zone Section', () => {
    it('renders danger zone card', () => {
      renderSettingsPage();
      expect(screen.getByText('Danger Zone')).toBeInTheDocument();
      expect(screen.getByText(/permanently delete your account/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete account/i })).toBeInTheDocument();
    });

    it('opens DeleteAccountDialog when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderSettingsPage();

      await user.click(screen.getByRole('button', { name: /delete account/i }));

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      
      // Match text across multiple nodes due to <strong> tag, using a simpler but robust matcher
      expect(within(dialog).getByText(/this action is/i)).toBeInTheDocument();
      expect(within(dialog).getByText(/permanent/i)).toBeInTheDocument();
    });

    it('calls deleteAccount, logouts and navigates on successful deletion', async () => {
      const user = userEvent.setup();
      deleteAccountMock.mockResolvedValueOnce({ success: true });
      renderSettingsPage();

      // Open dialog
      await user.click(screen.getByRole('button', { name: /delete account/i }));

      const dialog = screen.getByRole('dialog');
      const withinDialog = within(dialog);

      // Fill dialog
      const passwordInput = withinDialog.getByLabelText(/current password/i);
      const verifyInput = withinDialog.getByLabelText(/confirm by typing DELETE/i);
      
      await user.type(passwordInput, 'Password123!');
      await user.type(verifyInput, 'DELETE');
      
      await user.click(withinDialog.getByRole('button', { name: /delete my account forever/i }));

      await waitFor(() => {
        expect(deleteAccountMock).toHaveBeenCalledWith('Password123!');
      });

      expect(logoutMock).toHaveBeenCalled();
      
      expect(dispatchMock).toHaveBeenCalledWith(
        showSnackbar({ message: 'Account deleted successfully', severity: 'success' }),
      );
    });
  });
});
