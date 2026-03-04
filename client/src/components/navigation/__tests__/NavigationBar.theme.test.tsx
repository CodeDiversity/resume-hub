import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import NavigationBar from '@/components/navigation/NavigationBar';
import authReducer from '@/features/auth/authSlice';
import { semanticTheme } from '@/theme';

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

  it('renders single-row desktop IA destinations in order with jobs as the active destination', () => {
    renderNavigationBar({ route: '/jobs', mobile: false });

    const desktopBanner = screen.getByRole('banner');
    const primaryLabels = ['Dashboard', 'Bullets', 'Jobs', 'Applications', 'Build Resume', 'Profile'];
    const renderedPrimaryButtons = within(desktopBanner)
      .getAllByRole('button')
      .map((button) => button.textContent)
      .filter((label): label is string => primaryLabels.includes(label ?? ''));

    expect(renderedPrimaryButtons).toEqual(primaryLabels);
    expect(screen.getByRole('button', { name: 'Jobs' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Build Resume' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resume Builder' })).not.toBeInTheDocument();
  });

  it('shows grouped mobile IA parity with profile children and separated utility footer', async () => {
    const user = userEvent.setup();
    renderNavigationBar({ route: '/skills', mobile: true });

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));

    expect(screen.getByRole('button', { name: 'Skills' })).toHaveAttribute('aria-current', 'page');
    const drawerHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(drawerHeadings).toEqual(['Overview', 'Prepare', 'Build', 'Profile']);
    expect(screen.getByRole('button', { name: 'Work History' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skills' })).toBeInTheDocument();

    const utilityFooter = screen.getByTestId('mobile-utility-footer');
    expect(within(utilityFooter).queryByRole('button', { name: 'Work History' })).toBeNull();
    expect(within(utilityFooter).getByText('Signed in')).toBeInTheDocument();
    expect(within(utilityFooter).getByText('user@example.com')).toBeInTheDocument();
    expect(within(utilityFooter).getByRole('button', { name: 'Logout' })).toBeInTheDocument();
  });

  it('maps bullet detail routes to the bullets parent destination', () => {
    renderNavigationBar({ route: '/bullets/add', mobile: false });
    expect(screen.getByRole('button', { name: 'Bullets' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('desktop-nav-indicator-/bullets')).toBeInTheDocument();
  });

  it('maps jobs detail routes to the jobs parent destination', () => {
    renderNavigationBar({ route: '/jobs/123/parse', mobile: false });
    expect(screen.getByRole('button', { name: 'Jobs' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('desktop-nav-indicator-/jobs')).toBeInTheDocument();
  });

  it('shows profile parent state for profile child routes on desktop', () => {
    renderNavigationBar({ route: '/skills', mobile: false });

    const desktopProfileButton = screen.getByRole('button', { name: 'Profile' });
    expect(desktopProfileButton).toHaveAttribute('aria-current', 'page');
  });

  it('shows profile child indication in the mobile drawer for profile child routes', async () => {
    const user = userEvent.setup();
    renderNavigationBar({ route: '/skills', mobile: true });

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const childItem = screen.getByRole('button', { name: 'Skills' });
    expect(childItem).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('mobile-nav-indicator-/skills')).toBeInTheDocument();
  });

  it('does not force a primary active destination on out-of-IA protected routes', () => {
    renderNavigationBar({ route: '/onboarding', mobile: false });
    const activePrimaryButtons = screen
      .getAllByRole('button')
      .filter((button) =>
        ['Dashboard', 'Bullets', 'Jobs', 'Applications', 'Build Resume', 'Profile'].includes(
          button.textContent ?? '',
        ),
      )
      .filter((button) => button.getAttribute('aria-current') === 'page');

    expect(activePrimaryButtons).toHaveLength(0);
  });
});
