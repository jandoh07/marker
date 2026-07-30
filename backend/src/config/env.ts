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
  API_URL: z.url().optional(),
  ROOT_DOMAIN: z.string().default('localhost'),
});

export const env = envSchema.parse(process.env);
