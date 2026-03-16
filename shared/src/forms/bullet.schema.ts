import { z } from 'zod';

export const BulletSchema = z.object({
  text: z.string()
    .min(1, 'Content is required')
    .max(500, 'Max 500 characters exceeded'),
  strength: z.number().min(1).max(5),
  tags: z.array(z.string()).optional(),
});

export type BulletDto = z.infer<typeof BulletSchema>;
