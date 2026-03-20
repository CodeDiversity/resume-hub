import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

const urlSchema = z.string()
  .refine((val) => {
    if (!val) return true; // optional
    try {
      new URL(val.startsWith('http') ? val : `https://${val}`);
      return true;
    } catch {
      return false;
    }
  }, 'Invalid URL format');

const phoneSchema = z.string().refine((val) => {
  if (!val || val.trim() === '') return true; // optional
  const phoneNumber = parsePhoneNumberFromString(val, 'US');
  return phoneNumber ? phoneNumber.isValid() : false;
}, 'Invalid phone number format').optional();

export const ProfileSchema = z.object({
  fullName: z.string().min(1, 'Display name is required'),
  email: z.string().email('Invalid email format'),
  phone: phoneSchema,
  city: z.string().optional(),
  state: z.string().optional(),
  linkedInUrl: urlSchema,
  portfolioUrl: urlSchema,
});

export type ProfileDto = z.infer<typeof ProfileSchema>;
