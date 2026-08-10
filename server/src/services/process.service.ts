import si from 'systeminformation';
import type { ProcessSummary } from '../types/metrics.js';

export type ProcessSortBy = 'cpu' | 'memory';

function toIsoStarted(value: unknown): string {
  if (typeof value === 'string' && value) return value;
  if (typeof value === 'number' && value > 0) {
    // systeminformation may return seconds or ms depending on platform
    const ms = value < 1e12 ? value * 1000 : value;
    return new Date(ms).toISOString();
  }
  return '';
}

export async function listProcesses(
  sortBy: ProcessSortBy = 'cpu',
  limit = 50,
): Promise<ProcessSummary[]> {
  const data = await si.processes();
  const list = (data.list || []).map((p) => {
    const memory = typeof p.memRss === 'number' ? p.memRss : 0;
    return {
      pid: p.pid,
      name: p.name || p.command || `pid-${p.pid}`,
      cpu: Number(p.cpu) || 0,
      memory,
      memoryPercent: Number(p.mem) || 0,
      user: p.user || '',
      started: toIsoStarted(p.started),
      command: p.command || p.params || '',
    } satisfies ProcessSummary;
  });

  list.sort((a, b) => {
    if (sortBy === 'memory') {
      return b.memoryPercent - a.memoryPercent || b.memory - a.memory;
    }
    return b.cpu - a.cpu;
  });

  const safeLimit = Math.min(Math.max(limit, 1), 200);
  return list.slice(0, safeLimit).map((p) => ({
    ...p,
    cpu: Math.round(p.cpu * 10) / 10,
    memoryPercent: Math.round(p.memoryPercent * 10) / 10,
  }));
}

export async function getProcessByPid(pid: number): Promise<ProcessSummary | null> {
  const data = await si.processes();
  const p = (data.list || []).find((item) => item.pid === pid);
  if (!p) return null;

  const memory = typeof p.memRss === 'number' ? p.memRss : 0;
  return {
    pid: p.pid,
    name: p.name || p.command || `pid-${p.pid}`,
    cpu: Math.round((Number(p.cpu) || 0) * 10) / 10,
    memory,
    memoryPercent: Math.round((Number(p.mem) || 0) * 10) / 10,
    user: p.user || '',
    started: toIsoStarted(p.started),
    command: p.command || p.params || '',
  };
}
