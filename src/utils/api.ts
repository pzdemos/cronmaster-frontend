import type { ApiResponse, Job, ExecutionLog, Stats } from '@/types';

const API_BASE = '';

async function api<T>(url: string, opts: Omit<RequestInit, 'body'> & { body?: Record<string, unknown> } = {}): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const getJobs = (q?: Record<string, string>) =>
  api<Job[]>(`/api/jobs${q ? '?' + new URLSearchParams(q) : ''}`);

export const getJob = (id: string) => api<Job>(`/api/jobs/${id}`);
export const createJob = (body: Partial<Job>) => api<Job>('/api/jobs', { method: 'POST', body });
export const updateJob = (id: string, body: Partial<Job>) => api<Job>(`/api/jobs/${id}`, { method: 'PUT', body });
export const deleteJob = (id: string) => api<unknown>(`/api/jobs/${id}`, { method: 'DELETE' });
export const toggleJob = (id: string) => api<Job>(`/api/jobs/${id}/toggle`, { method: 'PATCH' });
export const runJob = (id: string) => api<unknown>(`/api/jobs/${id}/run`, { method: 'POST' });
export const getJobLogs = (id: string, q?: Record<string, string>) =>
  api<ExecutionLog[]>(`/api/jobs/${id}/logs${q ? '?' + new URLSearchParams(q) : ''}`);
export const getCronPresets = () => api<Record<string, string>>('/api/jobs/presets');

export const getLogs = (q?: Record<string, string>) =>
  api<ExecutionLog[]>(`/api/logs${q ? '?' + new URLSearchParams(q) : ''}`);

export const getStats = () => api<Stats>('/api/system/stats');
export const getStatus = () => api<{ mongodb: string }>('/api/system/status');
export const getSystemLogs = () => api<Array<{ level: string; message: string; timestamp: string }>>('/api/system/logs');

export default api;
