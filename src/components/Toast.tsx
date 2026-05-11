import { useEffect, useState } from 'react';
import type { ToastType } from '@/types';

let toastCallback: ((msg: string, type: ToastType) => void) | null = null;

export function showToast(message: string, type: ToastType = 'info') {
  toastCallback?.(message, type);
}

export default function Toast() {
  const [toast, setToast] = useState<{ msg: string; type: ToastType } | null>(null);

  useEffect(() => {
    toastCallback = (msg, type) => {
      setToast({ msg, type });
      setTimeout(() => setToast(null), 3000);
    };
    return () => { toastCallback = null; };
  }, []);

  if (!toast) return null;

  const borderColor = toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? '#22c55e' : '#27272a';

  return (
    <div
      className="fixed top-6 right-6 px-5 py-3 text-sm z-[2000] transition-transform duration-300"
      style={{
        background: '#111111',
        border: `1px solid ${borderColor}`,
        borderRadius: 8,
        color: '#fafafa',
        transform: toast ? 'translateX(0)' : 'translateX(120%)',
      }}
    >
      {toast.msg}
    </div>
  );
}
