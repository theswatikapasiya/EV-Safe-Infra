import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_ENV: z
    .enum(['development', 'staging', 'production'])
    .default('development'),
  VITE_API_BASE_URL: z.string().url().default('http://localhost:8000/api/v1'),
  VITE_WS_BASE_URL: z
    .string()
    .refine(
      (value) => value.startsWith('ws://') || value.startsWith('wss://'),
      'VITE_WS_BASE_URL must start with ws:// or wss://',
    )
    .default('ws://localhost:8000/ws'),
});

const rawEnv = (import.meta.env ?? {}) as Record<string, unknown>;

const parsed = envSchema.safeParse({
  VITE_APP_ENV: rawEnv.VITE_APP_ENV,
  VITE_API_BASE_URL: rawEnv.VITE_API_BASE_URL,
  VITE_WS_BASE_URL: rawEnv.VITE_WS_BASE_URL,
});

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
}

export const env = parsed.success
  ? parsed.data
  : envSchema.parse({});

