import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'info', timeout = 4000) => {
      const id = ++idCounter;
      setToasts((t) => [...t, { id, message, type }]);
      if (timeout) setTimeout(() => remove(id), timeout);
      return id;
    },
    [remove]
  );

  const toast = {
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error', 6000),
    info: (m) => push(m, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[200] flex w-80 max-w-[90vw] flex-col gap-2">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onClose }) {
  const map = {
    success: { icon: CheckCircle2, cls: 'border-brand/30 text-brand-dark' },
    error: { icon: AlertTriangle, cls: 'border-danger/30 text-danger' },
    info: { icon: Info, cls: 'border-[#e2e6df] text-ink-2' },
  };
  const { icon: Icon, cls } = map[toast.type] || map.info;
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-soft dark:bg-ink ${cls}`}
      role="alert"
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1 text-sm text-ink dark:text-paper">{toast.message}</p>
      <button onClick={onClose} className="text-ink-3 hover:text-ink dark:hover:text-paper">
        <X size={16} />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
