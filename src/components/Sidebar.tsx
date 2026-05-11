import { LayoutDashboard, FileText, Activity, ScrollText, Clock } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/jobs', icon: FileText, label: 'Tasks' },
  { to: '/history', icon: Activity, label: 'History' },
  { to: '/logs', icon: ScrollText, label: 'Logs' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  dbStatus: string;
}

export default function Sidebar({ isOpen, onClose, dbStatus }: Props) {
  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/60 z-[1999] backdrop-blur-sm transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed md:static top-0 left-0 h-full w-[240px] bg-bg-secondary border-r border-border flex flex-col z-[2000] transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
          <Clock size={22} className="text-accent" />
          <span className="text-lg font-semibold tracking-tight">CronMaster</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent-glow text-accent-hover'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-hover'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Status */}
        <div className="p-5 border-t border-border space-y-2 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-success shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-error'}`} />
            <span>{dbStatus === 'connected' ? 'MongoDB' : 'DB Offline'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
