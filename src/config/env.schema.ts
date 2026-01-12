import { z } from 'zod';

export const envSchema = z.object({
  JWT_SECRET: z.string().min(1),
});
