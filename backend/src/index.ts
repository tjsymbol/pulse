import 'dotenv/config';
import { createApp } from './app.js';
import { getAppVersion } from './utils/version.js';
import { logger } from './utils/logger.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

const app = createApp();

app.listen(port, host, () => {
  logger.info(`Pulse API v${getAppVersion()} listening on http://${host}:${port}`);
});
