import { describe, expect, it } from 'vitest'
import { semanticTheme } from '@/theme/semanticTheme'

describe('semantic theme primitives', () => {
  it('defines required semantic families for surface, text, action, and status', () => {
    expect(semanticTheme.palette.semantic).toBeDefined()
    expect(semanticTheme.palette.semantic.surface).toBeDefined()
    expect(semanticTheme.palette.semantic.text).toBeDefined()
    expect(semanticTheme.palette.semantic.action).toBeDefined()
    expect(semanticTheme.palette.semantic.status).toBeDefined()
  })

  it('includes state contract selectors on core components', () => {
    const components = semanticTheme.components ?? {}
    const buttonRoot = components.MuiButton?.styleOverrides?.root
    const listItemRoot = components.MuiListItemButton?.styleOverrides?.root

    expect(buttonRoot).toBeDefined()
    expect(listItemRoot).toBeDefined()
  })
})
