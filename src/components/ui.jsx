import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md' }) {
  const dim = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const text = size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <Link to={to} className="flex items-center gap-2.5 font-extrabold text-ink dark:text-paper">
      <span className={`${dim} flex items-center justify-center rounded-[10px] bg-brand`}>
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 fill-white">
          <path d="M4 4h16v3H4zM4 10.5h11v3H4zM4 17h16v3H4z" />
        </svg>
      </span>
      <span className={text}>
        Afri<em className="not-italic text-brand">Quote</em>
      </span>
    </Link>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-label="Loading"
    />
  );
}

export function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-ink-3">
      <Spinner className="text-brand" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl text-ink dark:text-paper">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-3">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-tint text-brand-dark',
    amber: 'bg-amber-light text-amber',
    danger: 'bg-danger/10 text-danger',
    neutral: 'bg-cream text-ink-2',
  };
  return (
    <div className="card flex items-center gap-4">
      {Icon && (
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={22} />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm text-ink-3">{label}</p>
        <p className="text-2xl font-extrabold text-ink dark:text-paper">{value}</p>
        {hint && <p className="mt-0.5 truncate text-xs text-ink-3">{hint}</p>}
      </div>
    </div>
  );
}

const STATUS_TONES = {
  active: 'bg-brand-tint text-brand-dark',
  trial: 'bg-amber-light text-amber',
  paid: 'bg-brand-tint text-brand-dark',
  signed: 'bg-brand-tint text-brand-dark',
  accepted: 'bg-brand-tint text-brand-dark',
  won: 'bg-brand-tint text-brand-dark',
  draft: 'bg-cream text-ink-2',
  sent: 'bg-blue-50 text-blue-700',
  viewed: 'bg-blue-50 text-blue-700',
  partial: 'bg-amber-light text-amber',
  overdue: 'bg-danger/10 text-danger',
  suspended: 'bg-danger/10 text-danger',
  expired: 'bg-danger/10 text-danger',
  declined: 'bg-danger/10 text-danger',
  lost: 'bg-danger/10 text-danger',
};

export function StatusBadge({ status }) {
  const tone = STATUS_TONES[status] || 'bg-cream text-ink-2';
  return <span className={`badge ${tone}`}>{String(status || '—').replace(/_/g, ' ')}</span>;
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="card flex flex-col items-center gap-2 py-12 text-center">
      <h3 className="text-xl text-ink dark:text-paper">{title}</h3>
      {message && <p className="max-w-sm text-sm text-ink-3">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
