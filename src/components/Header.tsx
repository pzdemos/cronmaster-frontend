import { Menu, Plus } from 'lucide-react';

interface Props {
  title: string;
  onMenuClick: () => void;
  onNewJob: () => void;
}

export default function Header({ title, onMenuClick, onNewJob }: Props) {
  return (
    <header className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-border flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-border bg-transparent text-text-muted hover:text-text-primary hover:bg-bg-hover hover:border-border-hover transition-colors"
        >
          <Menu size={18} />
        </button>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      <button
        onClick={onNewJob}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
      >
        <Plus size={14} />
        <span className="hidden sm:inline">New Task</span>
      </button>
    </header>
  );
}
