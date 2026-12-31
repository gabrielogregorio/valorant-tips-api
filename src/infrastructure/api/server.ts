import './docs/zod-extensions';
import '@/infrastructure/config/i18nTranslate';
import { app } from './app';
import { PORT } from './config/envs';
import { Database } from './database/database';
import { Log } from './logs';

const SHUTDOWN_TIMEOUT_MS = 10_000;
const database = new Database({ verbose: true });

const start = async () => {
  try {
    await database.connect();
  } catch (error) {
    const context = error instanceof Error ? { name: error.name, message: error.message } : {};
    Log.error('error on connect db', context);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    Log.info(`app started in http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    Log.info(`${signal} received, closing server`);
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    server.close(async () => {
      await database.close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

void start();
