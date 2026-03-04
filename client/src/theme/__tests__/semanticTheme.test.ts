import { describe, expect, it } from 'vitest'
import { semanticTheme, statePrecedenceOrder, focusVisibleOutlineWidth } from '@/theme/semanticTheme'

describe('semantic theme contract regression', () => {
  it('exposes semantic token families', () => {
    expect(semanticTheme.palette.semantic.surface).toBeDefined()
    expect(semanticTheme.palette.semantic.text).toBeDefined()
    expect(semanticTheme.palette.semantic.action).toBeDefined()
    expect(semanticTheme.palette.semantic.status).toBeDefined()
  })

  it('keeps explicit state precedence and focus-visible primitives', () => {
    expect(statePrecedenceOrder).toEqual(['disabled', 'selectedOrActive', 'hover'])
    expect(focusVisibleOutlineWidth).toBe(3)
  })

  it('keeps disabled/focus/selected selectors on core controls', () => {
    const buttonRoot = semanticTheme.components?.MuiButton?.styleOverrides?.root
    const listItemRoot = semanticTheme.components?.MuiListItemButton?.styleOverrides?.root
    const chipRoot = semanticTheme.components?.MuiChip?.styleOverrides?.root

    const serialized = JSON.stringify([buttonRoot, listItemRoot, chipRoot])

    expect(serialized).toContain('Mui-disabled')
    expect(serialized).toContain('Mui-focusVisible')
    expect(serialized).toContain('Mui-selected')
  })
})
