import { Font } from '@react-pdf/renderer';
import { createTw } from 'react-pdf-tailwind';

// Register fonts
Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOkCnqEu92Fr1Mu51xIIzIXKMny.ttf', fontWeight: 'normal', fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'Lora',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/lora/v32/0QI6MX1D_9B2G_7V1wjv_qc.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/lora/v32/0QI6MX1D_9B2G_7V1wjv_qc.ttf', fontWeight: 'bold' },
  ],
});

export const tw = createTw({
  theme: {
    fontFamily: {
      sans: ['Roboto', 'Helvetica', 'sans-serif'],
      serif: ['Lora', 'Times-Roman', 'serif'],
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
