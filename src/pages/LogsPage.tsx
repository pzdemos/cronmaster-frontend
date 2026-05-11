import { useEffect, useState } from 'react';
import { getSystemLogs } from '@/utils/api';
import { showToast } from '@/components/Toast';

interface LogEntry {
  level: string;
  message: string;
  timestamp: string;
}

const levelColors: Record<string, string> = {
  SUCCESS: '#22c55e',
  ERROR: '#ef4444',
  WARN: '#f59e0b',
  INFO: '#a1a1aa',
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    getSystemLogs().then(res => setLogs(res.data || [])).catch(e => showToast((e as Error).message, 'error'));
    const iv = setInterval(() => {
      getSystemLogs().then(res => setLogs(res.data || [])).catch(() => {});
    }, 5000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="bg-bg-secondary border border-border rounded p-5 h-[calc(100vh-140px)] overflow-y-auto font-mono text-xs leading-7">
      {logs.length === 0 ? (
        <div className="text-text-muted text-center py-20">No logs yet...</div>
      ) : (
        logs.map((log, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-accent whitespace-nowrap">[{new Date(log.timestamp).toLocaleString('en-US', { hour12: false })}]</span>
            <span className="uppercase font-medium" style={{ color: levelColors[log.level] || '#a1a1aa', minWidth: 48 }}>[{log.level}]</span>
            <span className="text-text-muted break-all">{log.message}</span>
          </div>
        ))
      )}
    </div>
  );
}
