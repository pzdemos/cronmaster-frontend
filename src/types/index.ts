export interface Job {
  _id: string;
  name: string;
  cronExpression: string;
  command: string;
  description?: string;
  isActive: boolean;
  lastRunAt?: string;
  lastRunStatus: 'success' | 'failed' | 'pending';
  lastRunOutput?: string;
  nextRunAt?: string;
  runCount: number;
  failCount: number;
  createdAt: string;
  updatedAt: string;
  timezone: string;
}

export interface ExecutionLog {
  _id: string;
  jobId: string;
  jobName: string;
  startedAt: string;
  endedAt?: string;
  status: 'success' | 'failed' | 'running';
  output?: string;
  error?: string;
  duration?: number;
  triggerType: 'scheduled' | 'manual';
}

export interface Stats {
  totalJobs: number;
  activeJobs: number;
  todayExecutions: number;
  todaySuccessRate: number;
  totalExecutions: number;
  successRate: number;
  schedulerCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  error?: string;
  message?: string;
}

export type ToastType = 'info' | 'success' | 'error';
