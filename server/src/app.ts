import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { healthRouter } from './routes/health.js';
import { metricsRouter } from './routes/metrics.js';
import { pm2Router } from './routes/pm2.js';
import { processesRouter } from './routes/processes.js';
import { versionRouter } from './routes/version.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
/** client 构建产物：client/dist（由 npm run build 生成） */
export const publicDir = join(__dirname, '../../client/dist');

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/health', healthRouter);
  app.use('/api/version', versionRouter);
  app.use('/api/metrics', metricsRouter);
  app.use('/api/processes', processesRouter);
  app.use('/api/pm2', pm2Router);

  const hasClient = existsSync(join(publicDir, 'index.html'));
  if (hasClient) {
    app.use(express.static(publicDir, { index: false }));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(join(publicDir, 'index.html'));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
