import axios from 'axios';
import { http, type ApiResponse } from './client';
import type { Pm2ProcessInfo, Pm2StartRequest } from '@/types/pm2';

function toApiError(err: unknown, fallback: string) {
  if (axios.isAxiosError(err)) {
    const payload = err.response?.data as ApiResponse | undefined;
    const error = new Error(payload?.message || err.message || fallback) as Error & {
      code?: number;
    };
    error.code = payload?.code;
    return error;
  }
  if (err instanceof Error) return err;
  return new Error(fallback);
}

export async function fetchPm2Status() {
  try {
    const { data } = await http.get<ApiResponse<{ available: boolean; message?: string }>>(
      '/pm2/status',
    );
    if (data.code !== 0 || !data.data) {
      throw new Error(data.message || '获取 PM2 状态失败');
    }
    return data.data;
  } catch (err) {
    throw toApiError(err, '获取 PM2 状态失败');
  }
}

export async function fetchPm2Processes() {
  try {
    const { data } = await http.get<ApiResponse<{ total: number; list: Pm2ProcessInfo[] }>>(
      '/pm2/processes',
    );
    if (data.code !== 0) {
      const error = new Error(data.message || '获取 PM2 列表失败') as Error & { code?: number };
      error.code = data.code;
      throw error;
    }
    return data.data || { total: 0, list: [] };
  } catch (err) {
    throw toApiError(err, '获取 PM2 列表失败');
  }
}

export async function startPm2Process(payload: Pm2StartRequest) {
  try {
    const { data } = await http.post<ApiResponse<Pm2ProcessInfo[]>>('/pm2/processes/start', payload);
    if (data.code !== 0) {
      throw new Error(data.message || '启动失败');
    }
    return data.data || [];
  } catch (err) {
    throw toApiError(err, '启动失败');
  }
}

export async function stopPm2Process(id: number) {
  try {
    const { data } = await http.post<ApiResponse<Pm2ProcessInfo | null>>(
      `/pm2/processes/${id}/stop`,
    );
    if (data.code !== 0) {
      throw new Error(data.message || '停止失败');
    }
    return data.data;
  } catch (err) {
    throw toApiError(err, '停止失败');
  }
}

export async function restartPm2Process(id: number) {
  try {
    const { data } = await http.post<ApiResponse<Pm2ProcessInfo | null>>(
      `/pm2/processes/${id}/restart`,
    );
    if (data.code !== 0) {
      throw new Error(data.message || '重启失败');
    }
    return data.data;
  } catch (err) {
    throw toApiError(err, '重启失败');
  }
}

export async function deletePm2Process(id: number) {
  try {
    const { data } = await http.delete<ApiResponse<{ id: number; deleted: boolean }>>(
      `/pm2/processes/${id}`,
    );
    if (data.code !== 0) {
      throw new Error(data.message || '删除失败');
    }
    return data.data;
  } catch (err) {
    throw toApiError(err, '删除失败');
  }
}
