import { normalizePhone, normalizeLinkedIn, normalizeWebsite, normalizeEmail } from './normalization';

describe('Normalization Utilities', () => {
  describe('normalizePhone', () => {
    it('should format US phone number with country code to national format', () => {
      expect(normalizePhone('+15551234567')).toBe('(555) 123-4567');
    });

    it('should format US phone number without country code to national format', () => {
      expect(normalizePhone('555-123-4567')).toBe('(555) 123-4567');
    });

    it('should format phone with parentheses to national format', () => {
      expect(normalizePhone('(555) 123-4567')).toBe('(555) 123-4567');
    });

    it('should handle phone with spaces', () => {
      expect(normalizePhone('555 123 4567')).toBe('(555) 123-4567');
    });

    it('should return trimmed input for invalid numbers', () => {
      expect(normalizePhone('  ')).toBe('');
      expect(normalizePhone('invalid')).toBe('invalid');
    });

    it('should handle empty string', () => {
      expect(normalizePhone('')).toBe('');
    });
  });

  describe('normalizeLinkedIn', () => {
    it('should convert LinkedIn username to full URL', () => {
      expect(normalizeLinkedIn('johndoe')).toBe('https://www.linkedin.com/in/johndoe');
    });

    it('should convert linkedin.com URL to www.linkedin.com with https', () => {
      expect(normalizeLinkedIn('linkedin.com/in/johndoe')).toBe('https://www.linkedin.com/in/johndoe');
    });

    it('should convert http to https', () => {
      expect(normalizeLinkedIn('http://linkedin.com/in/johndoe')).toBe('https://www.linkedin.com/in/johndoe');
    });

    it('should preserve full LinkedIn URL with https', () => {
      expect(normalizeLinkedIn('https://www.linkedin.com/in/johndoe')).toBe('https://www.linkedin.com/in/johndoe');
    });

    it('should handle LinkedIn URL with trailing slash', () => {
      expect(normalizeLinkedIn('https://www.linkedin.com/in/johndoe/')).toBe('https://www.linkedin.com/in/johndoe');
    });

    it('should return original input for non-LinkedIn URLs', () => {
      expect(normalizeLinkedIn('example.com')).toBe('example.com');
    });

    it('should handle empty string', () => {
      expect(normalizeLinkedIn('')).toBe('');
    });

    it('should trim whitespace', () => {
      expect(normalizeLinkedIn('  johndoe  ')).toBe('https://www.linkedin.com/in/johndoe');
    });
  });

  describe('normalizeWebsite', () => {
    it('should add https to URL without protocol', () => {
      expect(normalizeWebsite('example.com')).toBe('https://example.com');
    });

    it('should convert http to https', () => {
      expect(normalizeWebsite('http://example.com')).toBe('https://example.com');
    });

    it('should preserve https', () => {
      expect(normalizeWebsite('https://example.com')).toBe('https://example.com');
    });

    it('should handle URL with path', () => {
      expect(normalizeWebsite('example.com/blog')).toBe('https://example.com/blog');
    });

    it('should handle URL with query string', () => {
      expect(normalizeWebsite('example.com?foo=bar')).toBe('https://example.com?foo=bar');
    });

    it('should remove trailing slash from root path', () => {
      expect(normalizeWebsite('example.com/')).toBe('https://example.com');
    });

    it('should remove trailing slashes from non-root paths', () => {
      expect(normalizeWebsite('example.com/blog/')).toBe('https://example.com/blog');
    });

    it('should handle empty string', () => {
      expect(normalizeWebsite('')).toBe('');
    });

    it('should trim whitespace', () => {
      expect(normalizeWebsite('  example.com  ')).toBe('https://example.com');
    });

    it('should handle URL with hash', () => {
      expect(normalizeWebsite('example.com/#about')).toBe('https://example.com/#about');
    });
  });

  describe('normalizeEmail', () => {
    it('should convert email to lowercase', () => {
      expect(normalizeEmail('John.Doe@Example.COM')).toBe('john.doe@example.com');
    });

    it('should trim whitespace', () => {
      expect(normalizeEmail('  test@example.com  ')).toBe('test@example.com');
    });

    it('should handle empty string', () => {
      expect(normalizeEmail('')).toBe('');
    });

    it('should handle whitespace-only input', () => {
      expect(normalizeEmail('  ')).toBe('');
    });

    it('should handle email with multiple subdomains', () => {
      expect(normalizeEmail('USER@mail.Example.COM')).toBe('user@mail.example.com');
    });

    it('should preserve email with numbers', () => {
      expect(normalizeEmail('test123@Example.COM')).toBe('test123@example.com');
    });
  });
});