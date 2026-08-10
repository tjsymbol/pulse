import si from 'systeminformation';
import type {
  CpuMetrics,
  DiskMetrics,
  MemoryMetrics,
  NetworkMetrics,
  SystemOverview,
} from '../types/metrics.js';

function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export async function getCpuMetrics(): Promise<CpuMetrics> {
  const [load, cpu] = await Promise.all([si.currentLoad(), si.cpu()]);
  return {
    usage: round(load.currentLoad),
    cores: cpu.cores,
    model: cpu.brand || cpu.manufacturer || 'CPU',
    speed: cpu.speed,
    perCore: load.cpus.map((c) => round(c.load)),
  };
}

export async function getMemoryMetrics(): Promise<MemoryMetrics> {
  const mem = await si.mem();
  const usagePercent = mem.total > 0 ? (mem.used / mem.total) * 100 : 0;
  return {
    total: mem.total,
    used: mem.used,
    free: mem.free,
    available: mem.available,
    swapTotal: mem.swaptotal,
    swapUsed: mem.swapused,
    usagePercent: round(usagePercent),
  };
}

export async function getDiskMetrics(): Promise<DiskMetrics[]> {
  const disks = await si.fsSize();
  return disks.map((d) => ({
    mount: d.mount,
    fs: d.fs,
    type: d.type,
    total: d.size,
    used: d.used,
    free: d.available,
    usagePercent: round(d.use),
  }));
}

export async function getNetworkMetrics(): Promise<NetworkMetrics[]> {
  const stats = await si.networkStats();
  return stats
    .filter((n) => n.iface && !n.iface.toLowerCase().includes('loopback'))
    .map((n) => ({
      iface: n.iface,
      rxSec: Math.max(0, n.rx_sec || 0),
      txSec: Math.max(0, n.tx_sec || 0),
      rxBytes: n.rx_bytes || 0,
      txBytes: n.tx_bytes || 0,
    }));
}

export async function getOverview(): Promise<SystemOverview> {
  const [cpu, memory, disk, network, osInfo, time] = await Promise.all([
    getCpuMetrics(),
    getMemoryMetrics(),
    getDiskMetrics(),
    getNetworkMetrics(),
    si.osInfo(),
    si.time(),
  ]);

  return {
    timestamp: Date.now(),
    hostname: osInfo.hostname,
    platform: `${osInfo.distro || osInfo.platform} ${osInfo.release}`.trim(),
    uptime: time.uptime,
    cpu,
    memory,
    disk,
    network,
  };
}
