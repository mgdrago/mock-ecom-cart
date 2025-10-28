import 'dotenv/config';
import { z } from 'zod';
import path from 'node:path';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors);
  throw new Error('Environment validation failed');
}

const normalizeDatabaseUrl = (url: string) => {
  if (!url.startsWith('file:')) {
    return url;
  }

  const filePath = url.replace('file:', '');
  if (filePath.startsWith('./') || filePath.startsWith('../')) {
    const absolutePath = path.resolve(process.cwd(), filePath);
    return `file:${absolutePath.replace(/\\/g, '/')}`;
  }

  return url;
};

const corsOrigins = parsed.data.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean);

export const env = {
  ...parsed.data,
  DATABASE_URL: normalizeDatabaseUrl(parsed.data.DATABASE_URL),
  CORS_ORIGINS: corsOrigins.length > 0 ? corsOrigins : ['http://localhost:5173'],
};
