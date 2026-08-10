import type { Request, Response } from 'express';
import { fail } from '../utils/response.js';

export function notFound(_req: Request, res: Response) {
  res.status(404).json(fail(10005, '资源不存在'));
}
