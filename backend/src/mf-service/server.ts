import { pool } from '../config/db';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { createMfApp } from './app';

const server = createMfApp().listen(env.mfPort, () => {
  logger.info('MF service listening', { port: env.mfPort });
});

const shutdown = async () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
