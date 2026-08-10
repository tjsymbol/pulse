import { Router } from 'express';
import {
  deletePm2Process,
  getPm2Process,
  getPm2Status,
  listPm2Processes,
  restartPm2Process,
  startPm2Process,
  stopPm2Process,
} from '../services/pm2.service.js';
import { Pm2UnavailableError } from '../types/pm2.js';
import { fail, ok } from '../utils/response.js';

export const pm2Router = Router();

function parseId(raw: string): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 0) return null;
  return id;
}

function handlePm2Error(err: unknown, res: import('express').Response, next: import('express').NextFunction) {
  if (err instanceof Pm2UnavailableError) {
    res.status(503).json(fail(err.code, err.message));
    return;
  }
  if (err instanceof Error && err.message.includes('不能为空')) {
    res.status(400).json(fail(10004, err.message));
    return;
  }
  next(err);
}

pm2Router.get('/status', async (_req, res, next) => {
  try {
    res.json(ok(await getPm2Status()));
  } catch (err) {
    next(err);
  }
});

pm2Router.get('/processes', async (_req, res, next) => {
  try {
    const list = await listPm2Processes();
    res.json(ok({ total: list.length, list }));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});

pm2Router.get('/processes/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json(fail(10004, '无效的 PM2 id'));
      return;
    }
    const item = await getPm2Process(id);
    if (!item) {
      res.status(404).json(fail(10005, `PM2 进程不存在: ${id}`));
      return;
    }
    res.json(ok(item));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});

pm2Router.post('/processes/start', async (req, res, next) => {
  try {
    const list = await startPm2Process(req.body || {});
    res.json(ok(list));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});

pm2Router.post('/processes/:id/stop', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json(fail(10004, '无效的 PM2 id'));
      return;
    }
    const item = await stopPm2Process(id);
    res.json(ok(item));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});

pm2Router.post('/processes/:id/restart', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json(fail(10004, '无效的 PM2 id'));
      return;
    }
    const item = await restartPm2Process(id);
    res.json(ok(item));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});

pm2Router.delete('/processes/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json(fail(10004, '无效的 PM2 id'));
      return;
    }
    await deletePm2Process(id);
    res.json(ok({ id, deleted: true }));
  } catch (err) {
    handlePm2Error(err, res, next);
  }
});
