import axios from 'axios';

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data?: T;
  timestamp: number;
}

export const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

export async function fetchVersion() {
  const { data } = await http.get<ApiResponse<{ name: string; version: string }>>('/version');
  return data;
}
