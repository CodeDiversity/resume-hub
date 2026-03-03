import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import NavigationBar from '../NavigationBar';
import authReducer from '../../../features/auth/authSlice';
import { semanticTheme } from '../../../theme';

const createStore = () =>
  configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: {
          id: 'user-1',
          email: 'user@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
        token: 'token-1',
        isLoading: false,
        error: null,
      },
    },
  });

const mockMatchMedia = (mobile: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width') ? mobile : !mobile,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

const renderNavigationBar = ({ route = '/dashboard', mobile = false } = {}) => {
  const store = createStore();
  mockMatchMedia(mobile);

  return render(
    <Provider store={store}>
      <ThemeProvider theme={semanticTheme}>
        <MemoryRouter initialEntries={[route]}>
          <NavigationBar />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
};

describe('NavigationBar theme states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks desktop active route with accessible active semantics', () => {
    renderNavigationBar({ route: '/dashboard', mobile: false });

    const activeButton = screen.getByRole('button', { name: 'Dashboard' });
    expect(activeButton).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('desktop-nav-indicator-/dashboard')).toBeInTheDocument();
  });

  it('marks mobile drawer active route with selected semantics and indicator', () => {
    renderNavigationBar({ route: '/jobs', mobile: true });

    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toBeInTheDocument();
    const indicator = screen.getByTestId('mobile-nav-indicator-/jobs');
    const activeItem = indicator.closest('[role="button"]');
    expect(activeItem).not.toBeNull();
    expect(activeItem).toHaveClass('Mui-selected');
    expect(indicator).toBeInTheDocument();
  });

  it('applies a keyboard focus-visible class to desktop nav controls', async () => {
    const user = userEvent.setup();
    renderNavigationBar({ route: '/dashboard', mobile: false });

    await user.tab();
    await user.tab();

    const dashboardButton = screen.getByRole('button', { name: 'Dashboard' });
    expect(dashboardButton).toHaveClass('nav-focus-visible');
  });
});
