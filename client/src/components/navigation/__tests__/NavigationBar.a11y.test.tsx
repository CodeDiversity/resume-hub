import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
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

describe('NavigationBar accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('has no axe violations for the desktop authenticated shell', async () => {
    const { container } = renderNavigationBar({ route: '/dashboard', mobile: false });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no axe violations for the mobile drawer state', async () => {
    const user = userEvent.setup();
    const { container } = renderNavigationBar({ route: '/jobs', mobile: true });

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
