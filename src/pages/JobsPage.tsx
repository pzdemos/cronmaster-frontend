import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { getJobs, toggleJob, deleteJob, runJob } from '@/utils/api';
import { showToast } from '@/components/Toast';
import type { Job } from '@/types';
import JobTable from '@/components/JobTable';

interface Props {
  onEdit: (job: Job) => void;
  refreshKey: number;
}

const FILTERS = ['all', 'active', 'inactive'] as const;

export default function JobsPage({ onEdit, refreshKey }: Props) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q: Record<string, string> = { limit: '50' };
      if (filter !== 'all') q.status = filter;
      if (search) q.search = search;
      const res = await getJobs(q);
      setJobs(res.data || []);
    } catch (e) {
      showToast((e as Error).message, 'error');
    } finally { setLoading(false); }
  }, [filter, search]);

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

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <div className="flex items-center gap-2.5 bg-bg-secondary border border-border rounded-sm px-3.5 py-2 flex-1 max-w-sm">
          <Search size={14} className="text-text-muted flex-shrink-0" />
          <input value={search} onChange={e => { setSearch(e.target.value); }} placeholder="Search tasks..."
            className="bg-transparent border-none outline-none text-text-primary text-sm w-full placeholder:text-text-muted" />
        </div>
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-sm border text-xs font-medium transition-colors capitalize ${
                filter === f ? 'bg-accent-glow border-accent/30 text-accent-hover' : 'border-transparent text-text-muted hover:text-text-secondary'
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="text-text-muted text-center py-20">Loading...</div> :
        <JobTable jobs={jobs} onRun={handleRun} onEdit={onEdit} onToggle={handleToggle} onDelete={handleDelete} />}
    </div>
  );
}
