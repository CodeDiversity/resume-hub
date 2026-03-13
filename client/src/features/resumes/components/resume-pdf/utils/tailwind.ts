import { createTw as baseCreateTw } from 'react-pdf-tailwind';
import { registerFonts } from '@/features/resumes/utils/fontLoader';

export type TwFunction = ReturnType<typeof baseCreateTw>;

// Register ATS-safe fonts once
registerFonts();

export const createTw = baseCreateTw;

export const tw = createTw({
  theme: {
    fontFamily: {
      // Map to ATS-safe fonts only - these are used by the templates
      sans: ['Roboto', 'Open Sans', 'Lato', 'Arial', 'Helvetica', 'sans-serif'],
    },
    extend: {
      colors: {
        primary: '#111827',
        secondary: '#4b5563',
        muted: '#9ca3af',
        border: '#e5e7eb',
      },
      fontSize: {
        xxs: '8pt',
        xs: '9pt',
        sm: '10pt',
        base: '11pt',
        lg: '12pt',
        xl: '14pt',
        '2xl': '18pt',
        '3xl': '24pt',
      },
      spacing: {
        'page': '40pt',
        'section': '12pt',
        'header': '24pt',
      }
    },
  },
});
