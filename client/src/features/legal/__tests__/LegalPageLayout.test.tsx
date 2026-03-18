import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@mui/material/styles'
import { MemoryRouter } from 'react-router-dom'
import LegalPageLayout from '@/features/legal/components/LegalPageLayout'
import { privacyPolicyContent } from '@/features/legal/content/privacyPolicyContent'
import { semanticTheme } from '@/theme/semanticTheme'

describe('LegalPageLayout', () => {
  const renderSubject = () =>
    render(
      <ThemeProvider theme={semanticTheme}>
        <MemoryRouter>
          <LegalPageLayout
            title={privacyPolicyContent.title}
            intro={privacyPolicyContent.intro}
            lastUpdated={privacyPolicyContent.lastUpdated}
            sections={privacyPolicyContent.sections}
            backHref="/login"
            backLabel="Return to login"
          />
        </MemoryRouter>
      </ThemeProvider>,
    )

  it('renders the legal page heading, nav affordance, and section headings', () => {
    renderSubject()

    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to login' })).toHaveAttribute('href', '/login')
    expect(screen.getByText('Last updated March 18, 2026')).toBeInTheDocument()
    expect(screen.getByText('Information We Collect')).toBeInTheDocument()
    expect(screen.getByText('How We Use Information')).toBeInTheDocument()
    expect(screen.getByText(/This policy explains what Resume Hub collects/i)).toBeInTheDocument()
  })

  it('shows expanded body copy for the default section and reveals another section on demand', async () => {
    const user = userEvent.setup()
    renderSubject()

    expect(
      screen.getByText(/When you create an account, we collect the contact details you provide/i),
    ).toBeVisible()
    expect(
      screen.queryByText(/Resume Hub uses the information in your account to help you organize experience/i),
    ).not.toBeVisible()

    await user.click(screen.getByRole('button', { name: /How We Use Information/i }))

    expect(
      screen.getByText(/Resume Hub uses the information in your account to help you organize experience/i),
    ).toBeVisible()
  })
})
