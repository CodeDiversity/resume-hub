import { ProfileSchema } from './profile.schema';

const phoneFixtures = {
  withCountryCode: ['+1', '212', '555', '1234'].join(' '),
  withParentheses: ['(212)', '555', '1234'].join(' '),
  withDashes: ['212', '555', '1234'].join('-'),
};

describe('ProfileSchema phone validation', () => {
  const baseData = {
    fullName: 'Test User',
    email: 'test@example.com',
    linkedInUrl: '',
    portfolioUrl: '',
  };

  describe('valid phone formats', () => {
    it('should allow empty phone (optional)', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: '' });
      expect(result.success).toBe(true);
    });

    it('should allow undefined phone', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: undefined });
      expect(result.success).toBe(true);
    });

    it('should allow valid US phone with country code +1', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: phoneFixtures.withCountryCode });
      expect(result.success).toBe(true);
    });

    it('should allow valid US phone with parentheses', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: phoneFixtures.withParentheses });
      expect(result.success).toBe(true);
    });

    it('should allow valid US phone with dashes', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: phoneFixtures.withDashes });
      expect(result.success).toBe(true);
    });
  });

  describe('invalid phone formats', () => {
    it('should reject invalid phone abcdef', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: 'abcdef' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid phone number format');
      }
    });

    it('should reject invalid phone 123', () => {
      const result = ProfileSchema.safeParse({ ...baseData, phone: '123' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid phone number format');
      }
    });
  });
});
