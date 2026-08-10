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
  args?: string;
  cwd?: string;
}
