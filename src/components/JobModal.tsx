import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Job } from '@/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Job>) => void;
  editJob: Job | null;
}

const PRESETS: Record<string, string> = {
  'Every 5s': '*/5 * * * * *',
  'Every 10s': '*/10 * * * * *',
  'Every 30s': '*/30 * * * * *',
  'Every Min': '* * * * *',
  'Hourly': '0 * * * *',
  'Daily': '0 0 * * *',
  'Weekly': '0 0 * * 0',
};

export default function JobModal({ isOpen, onClose, onSubmit, editJob }: Props) {
  const [name, setName] = useState('');
  const [cron, setCron] = useState('* * * * *');
  const [command, setCommand] = useState('');
  const [desc, setDesc] = useState('');
  const [selectedPreset, setSelectedPreset] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editJob) {
        setName(editJob.name);
        setCron(editJob.cronExpression);
        setCommand(editJob.command);
        setDesc(editJob.description || '');
        setSelectedPreset('');
      } else {
        setName('');
        setCron('* * * * *');
        setCommand('');
        setDesc('');
        setSelectedPreset('');
      }
    }
  }, [isOpen, editJob]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !cron.trim() || !command.trim()) return;
    setLoading(true);
    try {
      await onSubmit({ name: name.trim(), cronExpression: cron.trim(), command: command.trim(), description: desc.trim() });
      onClose();
    } finally { setLoading(false); }
  };

  const applyPreset = (key: string) => {
    setSelectedPreset(key);
    setCron(PRESETS[key]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[1000]" onClick={onClose}>
      <div className="w-full max-w-lg bg-bg-secondary border border-border rounded p-6 animate-[modalIn_0.3s_ease]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <h2 className="text-lg font-semibold">{editJob ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary text-2xl leading-none"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-text-muted uppercase tracking-wider mb-1.5">Task Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Feishu Bot Notify" required
              className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-sm text-text-primary text-sm outline-none focus:border-accent transition-colors placeholder:text-text-muted" />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-muted uppercase tracking-wider mb-1.5">Schedule (Cron)</label>
            <input value={cron} onChange={e => { setCron(e.target.value); setSelectedPreset(''); }} required
              className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-sm text-text-primary text-sm font-mono outline-none focus:border-accent transition-colors" />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {Object.keys(PRESETS).map(k => (
                <button key={k} type="button" onClick={() => applyPreset(k)}
                  className={`px-2.5 py-1 text-xs rounded-sm border transition-colors ${
                    selectedPreset === k ? 'bg-accent-glow border-accent text-accent-hover' : 'bg-bg-tertiary border-border text-text-muted hover:border-accent'
                  }`}>
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-muted uppercase tracking-wider mb-1.5">Command / URL</label>
            <textarea value={command} onChange={e => setCommand(e.target.value)} rows={3} placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..." required
              className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-sm text-text-primary text-sm outline-none focus:border-accent transition-colors resize-none placeholder:text-text-muted" />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-muted uppercase tracking-wider mb-1.5">Description</label>
            <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Optional"
              className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-sm text-text-primary text-sm outline-none focus:border-accent transition-colors placeholder:text-text-muted" />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-sm border border-border text-text-muted text-sm hover:text-text-primary hover:border-border-hover transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 rounded-sm bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-50">
              {loading ? 'Processing...' : editJob ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
