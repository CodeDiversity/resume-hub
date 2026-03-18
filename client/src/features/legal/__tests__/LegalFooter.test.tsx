import { ThemeProvider } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import { within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LegalFooter from '@/features/legal/components/LegalFooter'
import { semanticTheme } from '@/theme/semanticTheme'

function renderFooter() {
  return render(
    <ThemeProvider theme={semanticTheme}>
      <MemoryRouter>
        <LegalFooter />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

describe('LegalFooter', () => {
  it('renders a legal footer landmark with both legal destinations', () => {
    renderFooter()

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByText('Resume Hub legal information')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toBeInTheDocument()
  })

  it('uses in-app routes for privacy policy and terms of service', () => {
    renderFooter()

    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms')
  })

  it('keeps the legal links grouped as text navigation rather than button controls', () => {
    renderFooter()

    const linksGroup = screen.getByLabelText('Legal links')

    expect(linksGroup).toBeInTheDocument()
    expect(within(linksGroup).getAllByRole('link')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Privacy Policy' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Terms of Service' })).not.toBeInTheDocument()
  })
})
