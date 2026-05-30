import { Search } from 'lucide-react';
import { Spinner, EmptyState } from './ui.jsx';

export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative w-full max-w-xs">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
      <input
        className="input pl-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

/**
 * Generic table.
 * columns: [{ key, header, render?(row), className?, align? }]
 */
export function DataTable({ columns, rows, loading, error, empty, onRowClick, keyField = '_id' }) {
  if (loading) {
    return (
      <div className="card flex h-48 items-center justify-center">
        <Spinner className="text-brand" />
      </div>
    );
  }
  if (error) return <EmptyState title="Couldn't load data" message={error} />;
  if (!rows || rows.length === 0) {
    return empty || <EmptyState title="Nothing here yet" message="Records will appear here once created." />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e6df] bg-white shadow-soft dark:border-white/10 dark:bg-white/[0.04]">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#e2e6df] bg-cream/60 text-left dark:border-white/10 dark:bg-white/[0.03]">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`px-4 py-3 font-bold text-ink-2 dark:text-paper/70 ${c.align === 'right' ? 'text-right' : ''} ${c.className || ''}`}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row[keyField]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-[#e2e6df] last:border-0 dark:border-white/10 ${
                  onRowClick ? 'cursor-pointer hover:bg-brand-tint2 dark:hover:bg-white/5' : ''
                }`}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`px-4 py-3 text-ink dark:text-paper/90 ${c.align === 'right' ? 'text-right' : ''} ${c.className || ''}`}
                  >
                    {c.render ? c.render(row) : row[c.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
