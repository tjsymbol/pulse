declare module 'pm2' {
  type Callback<T = unknown> = (err: Error | null, result?: T) => void;

  interface StartOptions {
    script?: string;
    name?: string;
    args?: string | string[];
    cwd?: string;
    env?: Record<string, string>;
    instances?: number | string;
    exec_mode?: 'fork' | 'cluster';
  }

  interface ProcessDescription {
    pm_id?: number;
    name?: string;
    pid?: number;
    pm2_env?: {
      status?: string;
      pm_uptime?: number;
      restart_time?: number;
      exec_mode?: string;
      pm_exec_path?: string;
      [key: string]: unknown;
    };
    monit?: {
      cpu?: number;
      memory?: number;
    };
  }

  interface Pm2Static {
    connect(cb: Callback): void;
    disconnect(): void;
    list(cb: Callback<ProcessDescription[]>): void;
    start(options: StartOptions | string, cb: Callback): void;
    stop(process: string | number, cb: Callback): void;
    restart(process: string | number, cb: Callback): void;
    delete(process: string | number, cb: Callback): void;
    describe(process: string | number, cb: Callback<ProcessDescription[]>): void;
  }

  const pm2: Pm2Static;
  export = pm2;
}
