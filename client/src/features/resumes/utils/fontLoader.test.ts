import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock @react-pdf/renderer Font - must be before imports
vi.mock('@react-pdf/renderer', () => ({
  Font: {
    register: vi.fn(() => Promise.resolve()),
  },
}));

// Import after mock setup
import { FONT_FAMILIES, loadFonts, registerFonts } from '@/features/resumes/utils/fontLoader';
import { Font } from '@react-pdf/renderer';

// Create a mock link element
const createMockLinkElement = (): HTMLLinkElement => {
  return {
    id: '',
    rel: '',
    href: '',
    setAttribute: vi.fn(),
    appendChild: vi.fn(),
  } as unknown as HTMLLinkElement;
};

describe('fontLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Reset the DOM state - fonts not loaded
    vi.spyOn(document, 'getElementById').mockReturnValue(null);
    vi.spyOn(document, 'createElement').mockReturnValue(createMockLinkElement());
    vi.spyOn(document.head, 'appendChild').mockImplementation(() => document.createComment('font-loader-test'));
  });

  describe('FONT_FAMILIES', () => {
    it('exports all supported font families', () => {
      expect(FONT_FAMILIES.inter).toBe('Inter');
      expect(FONT_FAMILIES.roboto).toBe('Roboto');
      expect(FONT_FAMILIES.openSans).toBe('Open Sans');
      expect(FONT_FAMILIES.lato).toBe('Lato');
      expect(FONT_FAMILIES.sourceSans3).toBe('Source Sans 3');
      expect(FONT_FAMILIES.lora).toBe('Lora');
    });
  });

  describe('loadFonts()', () => {
    it('loads web fonts via Google Fonts', () => {
      loadFonts();

      expect(document.createElement).toHaveBeenCalledWith('link');
    });

    it('registers PDF fonts for react-pdf', () => {
      loadFonts();

      expect(Font.register).toHaveBeenCalled();
    });

    it('does not duplicate web fonts if already loaded', () => {
      // Simulate fonts already loaded
      vi.spyOn(document, 'getElementById').mockReturnValue(createMockLinkElement());

      loadFonts();

      // createElement should not be called again
      expect(document.createElement).not.toHaveBeenCalled();
    });
  });

  describe('registerFonts() (legacy)', () => {
    it('registers PDF fonts for react-pdf', () => {
      registerFonts();

      expect(Font.register).toHaveBeenCalled();
    });
  });
});
