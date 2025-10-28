import { env } from './config/env';
import { app } from './app';

const port = env.PORT;

const server = app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});

const shutdown = (signal: string) => {
  console.info(`Received ${signal}. Closing server...`);
  server.close(() => {
    console.info('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection', reason);
});
