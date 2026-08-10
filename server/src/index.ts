import 'dotenv/config';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, publicDir } from './app.js';
import { getAppVersion } from './utils/version.js';
import { logger } from './utils/logger.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

const app = createApp();
const hasClient = existsSync(join(publicDir, 'index.html'));

app.listen(port, host, () => {
  logger.info(`Pulse v${getAppVersion()} listening on http://${host}:${port}`);
  if (hasClient) {
    logger.info(`Serving client from ${publicDir}`);
  } else {
    logger.warn(`Client not found at ${publicDir}; run "npm run build" for single-service UI`);
  }
});
