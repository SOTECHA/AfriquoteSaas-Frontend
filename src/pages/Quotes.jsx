import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, StatCard, StatusBadge, Spinner } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';
import QuoteBuilder from './QuoteBuilder.jsx';

// Which status each quote can advance to, surfaced as a quick action.
const NEXT = { draft: 'sent', sent: 'accepted', viewed: 'accepted' };

export default function Quotes() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => domainApi.listQuotes(), []);
  const clientsFetch = useFetch(() => domainApi.listClients(), []);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const quotes = data?.quotes || [];
  const stats = data?.stats || {};

  const advance = async (quote) => {
    const next = NEXT[quote.status];
    if (!next) return;
    setBusyId(quote._id);
    try {
      await domainApi.transitionQuote(quote._id, next);
      toast.success(`Quote marked ${next}`);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const convert = async (quote) => {
    setBusyId(quote._id);
    try {
      await domainApi.createInvoice({ quoteId: quote._id });
      toast.success('Invoice created from quote');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Quotes"
        subtitle="Create, send, and convert quotes."
        action={<button className="btn-primary" onClick={() => setBuilderOpen(true)}><Plus size={16} /> New quote</button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total quotes" value={stats.count ?? 0} tone="neutral" />
        <StatCard label="Accepted" value={stats.accepted ?? 0} tone="brand" />
        <StatCard label="Total value" value={formatCurrency(stats.totalValue, currency)} tone="neutral" />
        <StatCard label="Accepted value" value={formatCurrency(stats.acceptedValue, currency)} tone="brand" />
      </div>

      <DataTable
        loading={loading}
        error={error}
        rows={quotes}
        columns={[
          { key: 'number', header: 'Number', render: (r) => <span className="font-mono text-xs font-bold">{r.number}</span> },
          { key: 'clientName', header: 'Client', render: (r) => <span className="font-medium">{r.clientName}</span> },
          { key: 'title', header: 'Title', render: (r) => r.title || '—' },
          { key: 'total', header: 'Total', align: 'right', render: (r) => formatCurrency(r.total, r.currency) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
          {
            key: 'actions', header: '', align: 'right',
            render: (r) => (
              <div className="flex justify-end gap-2">
                {busyId === r._id ? (
                  <Spinner className="text-brand" />
                ) : (
                  <>
                    {NEXT[r.status] && (
                      <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => advance(r)}>
                        Mark {NEXT[r.status]}
                      </button>
                    )}
                    {r.status === 'accepted' && (
                      <button className="btn-primary px-3 py-1.5 text-xs" onClick={() => convert(r)}>
                        → Invoice
                      </button>
                    )}
                  </>
                )}
              </div>
            ),
          },
        ]}
      />

      <QuoteBuilder
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        onCreated={reload}
        clients={clientsFetch.data?.clients || []}
        defaultCurrency={currency}
      />
    </div>
  );
}
