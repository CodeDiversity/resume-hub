import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useRoutes } from 'react-router-dom'
import authReducer from '@/features/auth/authSlice'
import MainLayout from '@/layouts/MainLayout'
import PublicLayout from '@/layouts/PublicLayout'
import { routes } from '@/routes'
import { semanticTheme } from '@/theme/semanticTheme'

const RenderRoutes = () => useRoutes(routes)

function createAuthStore(isAuthenticated = false) {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: isAuthenticated
          ? {
              id: 'user-1',
              email: 'user@example.com',
              firstName: 'Test',
              lastName: 'User',
            }
          : null,
        token: isAuthenticated ? 'token-1' : null,
        isLoading: false,
        error: null,
      },
    },
  })
}

function renderAt(path: string) {
  return render(
    <ThemeProvider theme={semanticTheme}>
      <MemoryRouter initialEntries={[path]}>
        <RenderRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

function renderPublicShell(path = '/privacy') {
  return render(
    <ThemeProvider theme={semanticTheme}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/privacy" element={<div>Public legal page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  )
}

function renderProtectedShell({ path = '/dashboard', isAuthenticated = true } = {}) {
  const store = createAuthStore(isAuthenticated)

  return render(
    <Provider store={store}>
      <ThemeProvider theme={semanticTheme}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<div>Protected dashboard content</div>} />
            </Route>
            <Route path="/login" element={<div>Login page</div>} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  )
}

describe('legal routes', () => {
  it('keeps privacy and terms in the public route group instead of the protected layout', () => {
    const publicPaths = routes[0]?.children?.map((route) => route.path)
    const protectedPaths = routes[1]?.children?.map((route) => route.path)

    expect(publicPaths).toEqual(expect.arrayContaining(['/privacy', '/terms']))
    expect(protectedPaths).not.toEqual(expect.arrayContaining(['/privacy', '/terms']))
  })

  it('renders the privacy policy through the public route tree', async () => {
    renderAt('/privacy')

    expect(await screen.findByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByText('Information We Collect')).toBeInTheDocument()
    expect(
      screen.getByText(/Resume Hub uses the information in your account to help you organize experience/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to login' })).toHaveAttribute('href', '/login')
  })

  it('renders the terms of service through the public route tree', async () => {
    renderAt('/terms')

    expect(await screen.findByRole('heading', { name: 'Terms of Service' })).toBeInTheDocument()
    expect(screen.getByText('Using the Service')).toBeInTheDocument()
    expect(
      screen.getByText(/Resume Hub is provided on an as-available basis/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to login' })).toHaveAttribute('href', '/login')
  })

  it('renders the legal footer in the public shell without requiring auth', () => {
    renderPublicShell()

    expect(screen.getByText('Public legal page')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms')
  })

  it('renders protected content and the legal footer together when auth state exists', () => {
    renderProtectedShell({ isAuthenticated: true })

    expect(screen.getByText('Protected dashboard content')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms')
  })

  it('preserves protected-route redirect behavior when auth state is missing', () => {
    renderProtectedShell({ isAuthenticated: false })

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Protected dashboard content')).not.toBeInTheDocument()
  })
})
