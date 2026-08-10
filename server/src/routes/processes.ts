import { Router } from 'express';
import { getProcessByPid, listProcesses, type ProcessSortBy } from '../services/process.service.js';
import { fail, ok } from '../utils/response.js';

export const processesRouter = Router();

processesRouter.get('/', async (req, res, next) => {
  try {
    const sortRaw = String(req.query.sortBy || 'cpu');
    const sortBy: ProcessSortBy = sortRaw === 'memory' ? 'memory' : 'cpu';
    const limit = Number(req.query.limit || 50);
    const data = await listProcesses(sortBy, Number.isFinite(limit) ? limit : 50);
    res.json(ok({ sortBy, total: data.length, list: data }));
  } catch (err) {
    next(err);
  }
});

processesRouter.get('/:pid', async (req, res, next) => {
  try {
    const pid = Number(req.params.pid);
    if (!Number.isInteger(pid) || pid <= 0) {
      res.status(400).json(fail(10004, '无效的 pid'));
      return;
    }
    const processInfo = await getProcessByPid(pid);
    if (!processInfo) {
      res.status(404).json(fail(10005, `进程不存在: ${pid}`));
      return;
    }
    res.json(ok(processInfo));
  } catch (err) {
    next(err);
  }
});
