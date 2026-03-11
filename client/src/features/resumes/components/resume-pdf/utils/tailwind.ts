import React from 'react';
import { Font } from '@react-pdf/renderer';
import { createTw as baseCreateTw } from 'react-pdf-tailwind';

export type TwFunction = (className: string) => React.CSSProperties;

// Register ATS-safe fonts - these match the allowed font list in shared/src/resume-template-config.ts
Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOkCnqEu92Fr1Mu51xIIzIXKMny.ttf', fontWeight: 'normal', fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'Open Sans',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/opensans/v36/mem8YaGs126MiZpBA-UFVZ0e.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/opensans/v36/mem-YaGs126MiZpBA-VfOEGcq5WA.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/opensans/v36/mem6YaGs126MiZpBA-UFGJ0btt6J8e0fA6WEl4KyPhHl3bk93mwXUiVt3lUMu0fMB7OsqTXE7JWbrVE7P0vg_UfmIu.ttf', fontWeight: 'normal', fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'Lato',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/lato/v24/S6uyw4BMUTPHjx4wXg.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/lato/v24/S6u9w4BMUTPHh6UVSwiPHA.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/lato/v24/S6u8w4BMUTPHjxsAXC-qNiXg7Q.ttf', fontWeight: 'normal', fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'Arial',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/arial/v32/flm47C5jiQwb7aE1j1lV8nw7i3R_lw.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/arial/v32/flm47C5jiQwb7aE1j1lV8nw7i3R_mjw.ttf', fontWeight: 'bold' },
  ],
});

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
