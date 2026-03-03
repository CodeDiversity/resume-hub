import { alpha, createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    semantic: {
      surface: {
        canvas: string
        raised: string
        sunken: string
        overlay: string
      }
      text: {
        strong: string
        muted: string
        inverse: string
      }
      action: {
        primary: string
        primaryHover: string
        primaryActive: string
        selected: string
        hover: string
        focusRing: string
        disabledFill: string
        disabledText: string
      }
      status: {
        success: string
        warning: string
        error: string
        info: string
      }
    }
  }

  interface PaletteOptions {
    semantic?: {
      surface?: {
        canvas?: string
        raised?: string
        sunken?: string
        overlay?: string
      }
      text?: {
        strong?: string
        muted?: string
        inverse?: string
      }
      action?: {
        primary?: string
        primaryHover?: string
        primaryActive?: string
        selected?: string
        hover?: string
        focusRing?: string
        disabledFill?: string
        disabledText?: string
      }
      status?: {
        success?: string
        warning?: string
        error?: string
        info?: string
      }
    }
  }
}

const semantic = {
  surface: {
    canvas: '#F6FAFF',
    raised: '#FFFFFF',
    sunken: '#EAF2FF',
    overlay: '#D9E8FF',
  },
  text: {
    strong: '#0D1B2A',
    muted: '#44566C',
    inverse: '#FFFFFF',
  },
  action: {
    primary: '#0059D6',
    primaryHover: '#0048AD',
    primaryActive: '#003785',
    selected: '#D6E7FF',
    hover: '#E7F0FF',
    focusRing: '#00A3FF',
    disabledFill: '#CDD9EA',
    disabledText: '#6B7D95',
  },
  status: {
    success: '#0F8A3E',
    warning: '#B56B00',
    error: '#B22222',
    info: '#0060C7',
  },
} as const

export const statePrecedenceOrder = ['disabled', 'selectedOrActive', 'hover'] as const
export const focusVisibleOutlineWidth = 3

const focusVisibleStyle = {
  '&.Mui-focusVisible': {
    outline: `${focusVisibleOutlineWidth}px solid ${semantic.action.focusRing}`,
    outlineOffset: 2,
  },
}

export const semanticTheme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: { main: semantic.action.primary, contrastText: semantic.text.inverse },
    background: {
      default: semantic.surface.canvas,
      paper: semantic.surface.raised,
    },
    text: {
      primary: semantic.text.strong,
      secondary: semantic.text.muted,
    },
    success: { main: semantic.status.success },
    warning: { main: semantic.status.warning },
    error: { main: semantic.status.error },
    info: { main: semantic.status.info },
    semantic,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 700,
          ...focusVisibleStyle,
          '&:hover': {
            backgroundColor: semantic.action.primaryHover,
          },
          '&:active': {
            backgroundColor: semantic.action.primaryActive,
          },
          '&.Mui-disabled': {
            backgroundColor: semantic.action.disabledFill,
            color: semantic.action.disabledText,
            cursor: 'not-allowed',
            pointerEvents: 'none',
          },
        },
        containedPrimary: {
          backgroundColor: semantic.action.primary,
          color: semantic.text.inverse,
          '&:hover': {
            backgroundColor: semantic.action.primaryHover,
          },
          '&:active': {
            backgroundColor: semantic.action.primaryActive,
          },
          '&.Mui-disabled': {
            backgroundColor: semantic.action.disabledFill,
            color: semantic.action.disabledText,
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          color: semantic.text.strong,
          ...focusVisibleStyle,
          '&:hover': {
            backgroundColor: semantic.action.hover,
          },
          '&.Mui-selected': {
            backgroundColor: semantic.action.selected,
            borderLeft: `3px solid ${semantic.action.primary}`,
            fontWeight: 700,
          },
          '&.Mui-selected:hover': {
            backgroundColor: semantic.action.selected,
          },
          '&.Mui-disabled': {
            backgroundColor: semantic.action.disabledFill,
            color: semantic.action.disabledText,
            cursor: 'not-allowed',
            pointerEvents: 'none',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: semantic.text.strong,
          ...focusVisibleStyle,
          '&:hover': {
            backgroundColor: alpha(semantic.action.hover, 0.8),
          },
          '&.Mui-disabled': {
            color: semantic.action.disabledText,
            backgroundColor: semantic.action.disabledFill,
            cursor: 'not-allowed',
            pointerEvents: 'none',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          color: semantic.text.strong,
          border: `1px solid ${alpha(semantic.action.primary, 0.25)}`,
          backgroundColor: semantic.surface.raised,
          ...focusVisibleStyle,
          '&:hover': {
            backgroundColor: semantic.action.hover,
          },
          '&.MuiChip-filled': {
            backgroundColor: semantic.action.selected,
          },
          '&.Mui-disabled': {
            backgroundColor: semantic.action.disabledFill,
            color: semantic.action.disabledText,
            cursor: 'not-allowed',
            pointerEvents: 'none',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: semantic.surface.raised,
          borderColor: alpha(semantic.action.primary, 0.16),
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        standardSuccess: {
          backgroundColor: alpha(semantic.status.success, 0.12),
          color: semantic.text.strong,
        },
        standardWarning: {
          backgroundColor: alpha(semantic.status.warning, 0.12),
          color: semantic.text.strong,
        },
        standardError: {
          backgroundColor: alpha(semantic.status.error, 0.12),
          color: semantic.text.strong,
        },
        standardInfo: {
          backgroundColor: alpha(semantic.status.info, 0.12),
          color: semantic.text.strong,
        },
      },
    },
  },
})
