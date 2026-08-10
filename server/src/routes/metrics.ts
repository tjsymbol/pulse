import { Router } from 'express';
import {
  getCpuMetrics,
  getDiskMetrics,
  getMemoryMetrics,
  getNetworkMetrics,
  getOverview,
} from '../services/metrics.service.js';
import { ok } from '../utils/response.js';

export const metricsRouter = Router();

metricsRouter.get('/overview', async (_req, res, next) => {
  try {
    const data = await getOverview();
    res.json(ok(data));
  } catch (err) {
    next(err);
  }
});

metricsRouter.get('/cpu', async (_req, res, next) => {
  try {
    res.json(ok(await getCpuMetrics()));
  } catch (err) {
    next(err);
  }
});

metricsRouter.get('/memory', async (_req, res, next) => {
  try {
    res.json(ok(await getMemoryMetrics()));
  } catch (err) {
    next(err);
  }
});

metricsRouter.get('/disk', async (_req, res, next) => {
  try {
    res.json(ok(await getDiskMetrics()));
  } catch (err) {
    next(err);
  }
});

metricsRouter.get('/network', async (_req, res, next) => {
  try {
    res.json(ok(await getNetworkMetrics()));
  } catch (err) {
    next(err);
  }
});
