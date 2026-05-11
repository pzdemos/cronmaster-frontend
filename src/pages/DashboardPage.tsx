import { useEffect, useState, useCallback } from 'react';
import { Activity, Calendar, CheckCircle, List } from 'lucide-react';
import { getJobs, getStats, toggleJob, deleteJob, runJob } from '@/utils/api';
import { showToast } from '@/components/Toast';
import type { Job, Stats } from '@/types';
import JobTable from '@/components/JobTable';

interface Props {
  onEdit: (job: Job) => void;
  onNew: () => void;
  refreshKey: number;
}

export default function DashboardPage({ onEdit, onNew, refreshKey }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [s, j] = await Promise.all([getStats(), getJobs({ limit: '5' })]);
      setStats(s.data);
      setJobs(j.data || []);
    } catch (e) {
      showToast((e as Error).message, 'error');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  const handleRun = async (id: string) => {
    try { await runJob(id); showToast('Task triggered', 'success'); }
    catch (e) { showToast((e as Error).message, 'error'); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try { await toggleJob(id); showToast(isActive ? 'Task paused' : 'Task started', 'success'); load(); }
    catch (e) { showToast((e as Error).message, 'error'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try { await deleteJob(id); showToast('Task deleted', 'success'); load(); }
    catch (e) { showToast((e as Error).message, 'error'); }
  };

  if (loading) return <div className="text-text-muted text-center py-20">Loading...</div>;

  const statCards = [
    { label: 'Total Tasks', value: stats?.totalJobs ?? 0, icon: List, accent: 'text-text-primary' },
    { label: 'Active', value: stats?.activeJobs ?? 0, icon: Activity, accent: 'text-accent-hover' },
    { label: "Today's Runs", value: stats?.todayExecutions ?? 0, icon: Calendar, accent: 'text-text-primary' },
    { label: 'Success Rate', value: `${stats?.successRate ?? 0}%`, icon: CheckCircle, accent: 'text-green-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="bg-bg-secondary border border-border rounded p-6 hover:border-border-hover transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <s.icon size={14} className="text-text-muted" />
              <span className="text-xs font-medium text-text-muted uppercase tracking-wider">{s.label}</span>
            </div>
            <div className={`text-3xl font-semibold tracking-tight ${s.accent}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Tasks</h2>
          <button onClick={onNew} className="text-xs text-accent-hover hover:text-accent transition-colors">View All →</button>
        </div>
        <JobTable jobs={jobs} onRun={handleRun} onEdit={onEdit} onToggle={handleToggle} onDelete={handleDelete} />
      </div>
    </div>
  );
}
