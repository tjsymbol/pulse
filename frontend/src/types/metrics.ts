export interface CpuMetrics {
  usage: number;
  cores: number;
  model: string;
  speed: number;
  perCore: number[];
}

export interface MemoryMetrics {
  total: number;
  used: number;
  free: number;
  available: number;
  swapTotal: number;
  swapUsed: number;
  usagePercent: number;
}

export interface DiskMetrics {
  mount: string;
  fs: string;
  type: string;
  total: number;
  used: number;
  free: number;
  usagePercent: number;
}

export interface NetworkMetrics {
  iface: string;
  rxSec: number;
  txSec: number;
  rxBytes: number;
  txBytes: number;
}

export interface SystemOverview {
  timestamp: number;
  hostname: string;
  platform: string;
  uptime: number;
  cpu: CpuMetrics;
  memory: MemoryMetrics;
  disk: DiskMetrics[];
  network: NetworkMetrics[];
}

export interface ProcessSummary {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  memoryPercent: number;
  user: string;
  started: string;
  command: string;
}

export type MetricType = 'cpu' | 'memory' | 'disk' | 'network';
