import { Play, Pause, Pencil, Trash2 } from 'lucide-react';
import type { Job } from '@/types';

interface Props {
  jobs: Job[];
  onRun: (id: string) => void;
  onEdit: (job: Job) => void;
  onToggle: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { bg: string; color: string }> = {
    success: { bg: 'rgba(34,197,94,0.1)', color: '#22c55e' },
    failed: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
    pending: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
  };
  const s = map[status] || map.pending;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: s.bg, color: s.color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
      {status}
    </span>
  );
};

export default function JobTable({ jobs, onRun, onEdit, onToggle, onDelete }: Props) {
  const fmtDate = (d?: string) => d ? new Date(d).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'Never';

  return (
    <div className="bg-bg-secondary border border-border rounded overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {['Task', 'Schedule', 'Status', 'Last Run', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-text-muted bg-bg-tertiary">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job._id} className="border-b border-border hover:bg-bg-hover transition-colors">
                <td className="px-5 py-3.5">
                  <div className="font-medium text-sm">{job.name}</div>
                  {job.description && <div className="text-xs text-text-muted mt-0.5">{job.description}</div>}
                </td>
                <td className="px-5 py-3.5">
                  <code className="bg-accent-glow text-accent-hover px-2.5 py-1 rounded-sm text-xs font-mono">{job.cronExpression}</code>
                </td>
                <td className="px-5 py-3.5">
                  {job.isActive ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-accent-glow text-accent-hover">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-bg-tertiary text-text-muted">
                      <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-xs text-text-muted">{fmtDate(job.lastRunAt)}</td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-1.5">
                    <button onClick={() => onRun(job._id)} title="Run now" className="w-7 h-7 rounded-md border border-border bg-transparent text-text-muted flex items-center justify-center hover:border-border-hover hover:text-text-primary hover:bg-bg-hover transition-colors">
                      <Play size={12} />
                    </button>
                    <button onClick={() => onEdit(job)} title="Edit" className="w-7 h-7 rounded-md border border-border bg-transparent text-text-muted flex items-center justify-center hover:border-border-hover hover:text-text-primary hover:bg-bg-hover transition-colors">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => onToggle(job._id, job.isActive)} title={job.isActive ? 'Stop' : 'Start'}
                      className={`w-7 h-7 rounded-md border bg-transparent flex items-center justify-center transition-colors ${
                        job.isActive ? 'border-red-900/40 text-red-500 hover:bg-red-950/30' : 'border-green-900/40 text-green-500 hover:bg-green-950/30'
                      }`}>
                      {job.isActive ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                    <button onClick={() => onDelete(job._id)} title="Delete" className="w-7 h-7 rounded-md border border-border bg-transparent text-text-muted flex items-center justify-center hover:border-red-900/40 hover:text-red-500 hover:bg-red-950/20 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
