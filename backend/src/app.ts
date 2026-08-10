import cors from 'cors';
import express from 'express';
import { healthRouter } from './routes/health.js';
import { metricsRouter } from './routes/metrics.js';
import { pm2Router } from './routes/pm2.js';
import { processesRouter } from './routes/processes.js';
import { versionRouter } from './routes/version.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/health', healthRouter);
  app.use('/api/version', versionRouter);
  app.use('/api/metrics', metricsRouter);
  app.use('/api/processes', processesRouter);
  app.use('/api/pm2', pm2Router);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
