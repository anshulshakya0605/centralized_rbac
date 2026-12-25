import http from 'http';
import { connectDB, disconnectDB } from './config/db';
import app from './app';
import { env } from './config/env';
import { logger } from './config/logger';

let server: http.Server;

const startServer = async (): Promise<void> => {
  await connectDB();

  server = app.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.warn(`${signal} received. Starting graceful shutdown...`);
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Unhandled Promise Rejection');
  gracefulShutdown('unhandledRejection');
});

startServer();