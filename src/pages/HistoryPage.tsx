import { useEffect, useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import { getLogs } from '@/utils/api';
import { showToast } from '@/components/Toast';
import type { ExecutionLog } from '@/types';

const FILTERS = ['all', 'success', 'failed'] as const;

const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, { bg: string; color: string }> = {
    success: { bg: 'rgba(34,197,94,0.1)', color: '#22c55e' },
    failed: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
    running: { bg: 'rgba(124,58,237,0.1)', color: '#8b5cf6' },
  };
  const c = colors[status] || colors.running;
  return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: c.bg, color: c.color }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />{status}</span>;
};

interface Props {
  refreshKey: number;
}

export default function HistoryPage({ refreshKey }: Props) {
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q: Record<string, string> = { limit: '50' };
      if (filter !== 'all') q.status = filter;
      const res = await getLogs(q);
      setLogs(res.data || []);
    } catch (e) { showToast((e as Error).message, 'error'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const exportCSV = () => {
    const rows = [['Time', 'Task', 'Status', 'Duration', 'Trigger', 'Output'], ...logs.map(l => [
      new Date(l.startedAt).toISOString(), l.jobName, l.status, l.duration ? `${(l.duration / 1000).toFixed(1)}s` : '-', l.triggerType, (l.error || l.output || '').slice(0, 100),
    ])];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-sm border text-xs font-medium transition-colors capitalize ${
                filter === f ? 'bg-accent-glow border-accent/30 text-accent-hover' : 'border-transparent text-text-muted hover:text-text-secondary'
              }`}>{f}</button>
          ))}
        </div>
        <button onClick={exportCSV} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border border-border text-text-muted text-xs hover:text-text-primary hover:border-border-hover transition-colors">
          <Download size={12} />Export CSV</button>
      </div>

      {loading ? <div className="text-text-muted text-center py-20">Loading...</div> : (
        <div className="bg-bg-secondary border border-border rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Time', 'Task', 'Status', 'Duration', 'Trigger', 'Output'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-text-muted bg-bg-tertiary">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id} className="border-b border-border hover:bg-bg-hover transition-colors">
                    <td className="px-5 py-3 text-xs text-text-muted font-mono">{new Date(log.startedAt).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                    <td className="px-5 py-3 text-sm font-medium">{log.jobName}</td>
                    <td className="px-5 py-3"><StatusBadge status={log.status} /></td>
                    <td className="px-5 py-3 text-xs text-text-muted font-mono">{log.duration ? `${(log.duration / 1000).toFixed(1)}s` : '-'}</td>
                    <td className="px-5 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-bg-tertiary text-text-muted capitalize">{log.triggerType}</span></td>
                    <td className="px-5 py-3 text-xs text-text-muted max-w-xs truncate">{log.error || log.output?.slice(0, 60) || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
