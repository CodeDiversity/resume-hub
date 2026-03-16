import { z } from 'zod';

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

export const ProfileSchema = z.object({
  fullName: z.string().min(1, 'Display name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  linkedInUrl: urlSchema,
  portfolioUrl: urlSchema,
});

export type ProfileDto = z.infer<typeof ProfileSchema>;
