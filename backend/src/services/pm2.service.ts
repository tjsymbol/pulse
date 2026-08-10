import pm2 from 'pm2';
import type { Pm2ProcessInfo, Pm2StartRequest } from '../types/pm2.js';
import { Pm2UnavailableError } from '../types/pm2.js';

type Pm2Proc = {
  pm_id?: number;
  name?: string;
  pid?: number;
  pm2_env?: {
    status?: string;
    pm_uptime?: number;
    restart_time?: number;
    exec_mode?: string;
    pm_exec_path?: string;
  };
  monit?: {
    cpu?: number;
    memory?: number;
  };
};

let connectPromise: Promise<void> | null = null;

function connectPm2(): Promise<void> {
  if (!connectPromise) {
    connectPromise = new Promise((resolve, reject) => {
      pm2.connect((err) => {
        if (err) {
          connectPromise = null;
          reject(new Pm2UnavailableError(err.message || '无法连接 PM2'));
          return;
        }
        resolve();
      });
    });
  }
  return connectPromise;
}

async function withPm2<T>(fn: () => Promise<T>): Promise<T> {
  try {
    await connectPm2();
    return await fn();
  } catch (err) {
    if (err instanceof Pm2UnavailableError) throw err;
    const message = err instanceof Error ? err.message : 'PM2 操作失败';
    if (/not found|Cannot find module|EPERM|connect/i.test(message)) {
      throw new Pm2UnavailableError(message);
    }
    throw err;
  }
}

function mapProcess(proc: Pm2Proc): Pm2ProcessInfo {
  const env = proc.pm2_env || {};
  return {
    id: proc.pm_id ?? -1,
    name: proc.name || 'unknown',
    pid: proc.pid || 0,
    status: env.status || 'unknown',
    cpu: proc.monit?.cpu ?? 0,
    memory: proc.monit?.memory ?? 0,
    uptime: env.pm_uptime || null,
    restarts: env.restart_time ?? 0,
    execMode: env.exec_mode || 'fork',
    script: env.pm_exec_path || '',
  };
}

export async function listPm2Processes(): Promise<Pm2ProcessInfo[]> {
  return withPm2(
    () =>
      new Promise((resolve, reject) => {
        pm2.list((err, list) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(((list || []) as Pm2Proc[]).map(mapProcess));
        });
      }),
  );
}

export async function getPm2Process(id: number): Promise<Pm2ProcessInfo | null> {
  return withPm2(
    () =>
      new Promise((resolve, reject) => {
        pm2.describe(id, (err, list) => {
          if (err) {
            reject(err);
            return;
          }
          const item = ((list || []) as Pm2Proc[])[0];
          resolve(item ? mapProcess(item) : null);
        });
      }),
  );
}

export async function startPm2Process(payload: Pm2StartRequest): Promise<Pm2ProcessInfo[]> {
  const script = payload.script?.trim();
  if (!script) {
    throw new Error('script 不能为空');
  }

  return withPm2(
    () =>
      new Promise((resolve, reject) => {
        pm2.start(
          {
            script,
            name: payload.name?.trim() || undefined,
            args: payload.args,
            cwd: payload.cwd,
            env: payload.env,
            instances: payload.instances,
            exec_mode: payload.execMode,
          },
          (err) => {
            if (err) {
              reject(err);
              return;
            }
            pm2.list((listErr, list) => {
              if (listErr) {
                reject(listErr);
                return;
              }
              const mapped = ((list || []) as Pm2Proc[]).map(mapProcess);
              const started = payload.name
                ? mapped.filter((p) => p.name === payload.name)
                : mapped;
              resolve(started.length ? started : mapped);
            });
          },
        );
      }),
  );
}

async function controlPm2(
  action: 'stop' | 'restart' | 'delete',
  id: number,
): Promise<Pm2ProcessInfo | null> {
  return withPm2(
    () =>
      new Promise((resolve, reject) => {
        const runner =
          action === 'stop' ? pm2.stop : action === 'restart' ? pm2.restart : pm2.delete;
        runner(id, (err) => {
          if (err) {
            reject(err);
            return;
          }
          if (action === 'delete') {
            resolve(null);
            return;
          }
          pm2.describe(id, (descErr, list) => {
            if (descErr) {
              reject(descErr);
              return;
            }
            const item = ((list || []) as Pm2Proc[])[0];
            resolve(item ? mapProcess(item) : null);
          });
        });
      }),
  );
}

export function stopPm2Process(id: number) {
  return controlPm2('stop', id);
}

export function restartPm2Process(id: number) {
  return controlPm2('restart', id);
}

export function deletePm2Process(id: number) {
  return controlPm2('delete', id);
}

export async function getPm2Status(): Promise<{ available: boolean; message?: string }> {
  try {
    await listPm2Processes();
    return { available: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PM2 不可用';
    return { available: false, message };
  }
}
