import dotenv from 'dotenv';

dotenv.config();

type NodeEnv = 'development' | 'test' | 'production';

function required(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const env = Object.freeze({
  nodeEnv: (process.env.NODE_ENV ?? 'development') as NodeEnv,
  databaseUrl: required('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/wealth_hackathon'),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? '',
  jwtAccessSecret: required('JWT_ACCESS_SECRET', 'dev-access-secret-change-me'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-me'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  mainPort: Number(process.env.MAIN_PORT ?? 4000),
  equityPort: Number(process.env.EQUITY_PORT ?? 4001),
  mfPort: Number(process.env.MF_PORT ?? 4002),
  equityServiceUrl: process.env.EQUITY_SERVICE_URL ?? 'http://localhost:4001',
  mfServiceUrl: process.env.MF_SERVICE_URL ?? 'http://localhost:4002',
  equityServiceJwtSecret: required('EQUITY_SERVICE_JWT_SECRET', 'dev-equity-service-secret'),
  mfServiceApiKey: required('MF_SERVICE_API_KEY', 'mf-service-api-key'),
  mfServiceHmacSecret: required('MF_SERVICE_HMAC_SECRET', 'dev-mf-hmac-secret'),
  corsOrigin: process.env.CORS_ORIGIN ?? '*'
} as const);

export type Env = Readonly<typeof env>;
