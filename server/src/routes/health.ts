import { Router } from 'express';
import { ok } from '../utils/response.js';
import { getAppVersion } from '../utils/version.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json(
    ok({
      status: 'ok',
      version: getAppVersion(),
      uptime: process.uptime(),
    }),
  );
});
