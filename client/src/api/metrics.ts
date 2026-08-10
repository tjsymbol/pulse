import { http, type ApiResponse } from './client';
import type { ProcessSummary, SystemOverview } from '@/types/metrics';

export async function fetchOverview() {
  const { data } = await http.get<ApiResponse<SystemOverview>>('/metrics/overview');
  if (data.code !== 0 || !data.data) {
    throw new Error(data.message || '获取监控概览失败');
  }
  return data.data;
}

export async function fetchProcesses(sortBy: 'cpu' | 'memory' = 'cpu', limit = 50) {
  const { data } = await http.get<
    ApiResponse<{ sortBy: string; total: number; list: ProcessSummary[] }>
  >('/processes', { params: { sortBy, limit } });
  if (data.code !== 0 || !data.data) {
    throw new Error(data.message || '获取进程列表失败');
  }
  return data.data;
}

export async function fetchProcess(pid: number) {
  const { data } = await http.get<ApiResponse<ProcessSummary>>(`/processes/${pid}`);
  if (data.code !== 0 || !data.data) {
    throw new Error(data.message || '获取进程详情失败');
  }
  return data.data;
}
