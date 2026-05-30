import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Spinner } from './ui.jsx';

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative z-10 w-full ${widths[size]} max-h-[88vh] overflow-hidden rounded-2xl border border-[#e2e6df] bg-white shadow-soft dark:border-white/10 dark:bg-ink`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-[#e2e6df] px-6 py-4 dark:border-white/10">
          <h3 className="text-xl">{title}</h3>
          <button onClick={onClose} className="text-ink-3 hover:text-ink dark:hover:text-paper">
            <X size={20} />
          </button>
        </div>
        <div className="max-h-[64vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-[#e2e6df] px-6 py-4 dark:border-white/10">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={loading}>Cancel</button>
          <button
            className={danger ? 'btn bg-danger text-white hover:bg-danger/90' : 'btn-primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <Spinner /> : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-2 dark:text-paper/80">{message}</p>
    </Modal>
  );
}
