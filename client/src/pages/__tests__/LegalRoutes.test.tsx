import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { routes } from '@/routes'
import { semanticTheme } from '@/theme/semanticTheme'

const RenderRoutes = () => useRoutes(routes)

function renderAt(path: string) {
  return render(
    <ThemeProvider theme={semanticTheme}>
      <MemoryRouter initialEntries={[path]}>
        <RenderRoutes />
      </MemoryRouter>
    </ThemeProvider>,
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
})
