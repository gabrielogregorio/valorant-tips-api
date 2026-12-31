import '../wrappers/envs';
import { z } from 'zod';

const isProduction = process.env.NODE_ENV === 'production';

const requiredInProduction = isProduction ? z.string().min(1) : z.string().default('');

const schemaEnvs = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGO_URI: z.string().min(1),
  SECURITY_CODE: z.string().min(8),
  JWT_SECRET: z.string().min(16),
  CLOUDINARY_CLOUD_NAME: requiredInProduction,
  CLOUDINARY_API_KEY: requiredInProduction,
  CLOUDINARY_API_SECRET: requiredInProduction,
  DISABLE_LOGS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  API_VERSION: z.string().optional(),
  // eslint-disable-next-line @typescript-eslint/naming-convention -- nome definido pelo npm/pnpm
  npm_package_version: z.string().optional(),
  CORS_ORIGINS: z.string().default(''),
  // Base pública das imagens salvas localmente (em produção as imagens vêm do Cloudinary com URL completa).
  PUBLIC_URL: z.string().optional(),
});

const parsed = schemaEnvs.safeParse(process.env);

if (!parsed.success) {
  // Falha cedo: subir com segredo vazio assinaria token com chave vazia.
  console.error('Invalid environment variables', z.treeifyError(parsed.error));
  process.exit(1);
}

const envs = parsed.data;

export const {
  PORT,
  NODE_ENV,
  MONGO_URI,
  SECURITY_CODE,
  JWT_SECRET,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  DISABLE_LOGS,
} = envs;

export const PUBLIC_URL = (envs.PUBLIC_URL ?? `http://localhost:${envs.PORT}`).replace(/\/$/, '');

export const API_VERSION = envs.API_VERSION ?? envs.npm_package_version ?? 'unknown';

export const CORS_ORIGINS = envs.CORS_ORIGINS.split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
