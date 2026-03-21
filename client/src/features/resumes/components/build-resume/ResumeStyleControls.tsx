import { Box, FormControl, InputLabel, MenuItem, Select, TextField, Typography, Stack, Button } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import type { FontFamily } from '@/features/resumes/components/build-resume/types';

// Default styling constants - must match shared/src/resume-template-config.ts
const DEFAULT_THEME_COLOR = '#333333';

interface ResumeStyleControlsProps {
  themeColor: string;
  fontFamily: FontFamily;
  onThemeColorChange: (color: string) => void;
  onFontFamilyChange: (fontFamily: FontFamily) => void;
  onReset: () => void;
  isDirty: boolean;
}

// ATS-safe font presets
const FONT_OPTIONS: FontFamily[] = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora', 'Arial'];

// Color preset swatches
const COLOR_PRESETS = [
  '#333333', // Dark Gray
  '#1a237e', // Indigo
  '#0d47a1', // Blue
  '#00695c', // Teal
  '#2e7d32', // Green
  '#f57c00', // Orange
  '#c62828', // Red
  '#6a1b9a', // Purple
];

export default function ResumeStyleControls({
  themeColor,
  fontFamily,
  onThemeColorChange,
  onFontFamilyChange,
  onReset,
  isDirty,
}: ResumeStyleControlsProps) {
  const handleCustomColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    let value = event.target.value;
    // Auto-add # if missing
    if (value && !value.startsWith('#')) {
      value = '#' + value;
    }
    onThemeColorChange(value);
  };

  const handleCustomColorBlur = () => {
    // Normalize to valid hex or reset to default
    const hexRegex = /^#(?:[0-9A-Fa-f]{6})$/;
    if (!hexRegex.test(themeColor)) {
      onThemeColorChange(DEFAULT_THEME_COLOR);
    }
  };

  const isAtDefault =
    themeColor === DEFAULT_THEME_COLOR &&
    fontFamily === 'Roboto';

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Style Options
        </Typography>
        <Button
          size="small"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
          disabled={isAtDefault}
          sx={{ textTransform: 'none' }}
        >
          Reset
        </Button>
      </Stack>

      {/* Theme Color */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1, display: 'block' }}>
          Theme Color
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap', gap: 0.5 }}>
          {COLOR_PRESETS.map((color) => (
            <Box
              key={color}
              onClick={() => onThemeColorChange(color)}
              sx={{
                width: 32,
                height: 32,
                bgcolor: color,
                borderRadius: 1,
                cursor: 'pointer',
                border: themeColor === color ? '3px solid' : '1px solid',
                borderColor: themeColor === color ? 'primary.main' : 'divider',
                transition: 'all 0.15s ease',
                boxShadow: themeColor === color ? 2 : 0,
                '&:hover': {
                  transform: 'scale(1.1)',
                },
              }}
              role="radio"
              aria-checked={themeColor === color}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onThemeColorChange(color);
                }
              }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          label="Custom Color"
          value={themeColor}
          onChange={handleCustomColorChange}
          onBlur={handleCustomColorBlur}
          placeholder="#333333"
          error={!/^#(?:[0-9A-Fa-f]{6})$/.test(themeColor)}
          helperText={!/^#(?:[0-9A-Fa-f]{6})$/.test(themeColor) ? 'Enter a valid hex color (e.g., #333333)' : ''}
          sx={{ width: '100%', maxWidth: 200 }}
          inputProps={{ maxLength: 7 }}
        />
      </Box>

      {/* Font Family */}
      <FormControl fullWidth size="small">
        <InputLabel id="font-family-label">Font Family</InputLabel>
        <Select
          labelId="font-family-label"
          id="font-family-select"
          value={fontFamily}
          label="Font Family"
          onChange={(event) => onFontFamilyChange(event.target.value as FontFamily)}
        >
          {FONT_OPTIONS.map((font) => (
            <MenuItem key={font} value={font} sx={{ fontFamily: font }}>
              {font}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Saved/Unsaved Status */}
      {isDirty && (
        <Typography variant="caption" color="warning.main" sx={{ display: 'block', mt: 1.5 }}>
          You have unsaved styling changes
        </Typography>
      )}
    </Box>
  );
}
