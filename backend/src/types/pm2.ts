export interface Pm2ProcessInfo {
  id: number;
  name: string;
  pid: number;
  status: string;
  cpu: number;
  memory: number;
  uptime: number | null;
  restarts: number;
  execMode: string;
  script: string;
}

export interface Pm2StartRequest {
  script: string;
  name?: string;
  args?: string | string[];
  cwd?: string;
  env?: Record<string, string>;
  instances?: number | string;
  execMode?: 'fork' | 'cluster';
}

export class Pm2UnavailableError extends Error {
  readonly code = 10002;

  constructor(message = 'PM2 未安装或无法连接') {
    super(message);
    this.name = 'Pm2UnavailableError';
  }
}
