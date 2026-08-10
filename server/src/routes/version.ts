import { Router } from 'express';
import { ok } from '../utils/response.js';
import { getAppVersion } from '../utils/version.js';

export const versionRouter = Router();

versionRouter.get('/', (_req, res) => {
  res.json(
    ok({
      name: 'Pulse',
      version: getAppVersion(),
    }),
  );
});
