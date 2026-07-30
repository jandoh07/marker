import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(1),
  LOG_LEVEL: z.enum(['debug', 'info']).optional(),
  COOKIE_DOMAIN: z.string().optional(),
  API_URL: z.url().optional(),
  FRONTEND_URLS: z
    .string()
    .optional()
    .transform((value) => {
      if (!value) {
        return [];
      }

      return value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    }),
});

export const env = envSchema.parse(process.env);
