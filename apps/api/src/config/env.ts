import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
  DATABASE_URL: z.string().url(),
  /** Facultatif : vide = pas de Redis (hébergement gratuit). */
  REDIS_URL: z.union([z.literal(''), z.string().url()]).default(''),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET : 32 caractères minimum'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET : 32 caractères minimum'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(30),
  /** `console` : les e-mails sont affichés dans le terminal de l'API (développement). */
  EMAIL_PROVIDER: z.enum(['console', 'resend']).default('console'),
  RESEND_API_KEY: z.string().default(''),
  EMAIL_FROM: z.string().default('ProxiWatch <alertes@example.com>'),
}).refine((e) => e.JWT_ACCESS_SECRET !== e.JWT_REFRESH_SECRET, {
  message: 'JWT_ACCESS_SECRET et JWT_REFRESH_SECRET doivent être différents',
  path: ['JWT_REFRESH_SECRET'],
}).refine((e) => e.EMAIL_PROVIDER !== 'resend' || e.RESEND_API_KEY.length > 0, {
  message: 'RESEND_API_KEY est requis quand EMAIL_PROVIDER=resend',
  path: ['RESEND_API_KEY'],
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Variables d’environnement invalides :', z.flattenError(parsed.error).fieldErrors);
    process.exit(1);
  }
  return parsed.data;
}

export const env = loadEnv();
