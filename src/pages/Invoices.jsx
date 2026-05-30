import { useState } from 'react';
import { PageHeader, StatCard, StatusBadge, Spinner } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

const METHODS = ['bank_transfer', 'paystack', 'flutterwave', 'mpesa', 'mtn_momo', 'eft', 'cash'];

export default function Invoices() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => domainApi.listInvoices(), []);
  const [payFor, setPayFor] = useState(null);
  const [pay, setPay] = useState({ amount: '', method: 'bank_transfer', reference: '' });
  const [saving, setSaving] = useState(false);

  const invoices = data?.invoices || [];
  const stats = data?.stats || {};

  const openPay = (inv) => {
    setPayFor(inv);
    setPay({ amount: String((inv.total || 0) - (inv.amountPaid || 0)), method: inv.paymentMethod || 'bank_transfer', reference: '' });
  };

  const submitPayment = async () => {
    if (!Number(pay.amount)) return toast.error('Enter a payment amount');
    setSaving(true);
    try {
      await domainApi.recordPayment(payFor._id, { amount: Number(pay.amount), method: pay.method, reference: pay.reference });
      toast.success('Payment recorded');
      setPayFor(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Track payments and outstanding balances." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Invoices" value={stats.count ?? 0} tone="neutral" />
        <StatCard label="Paid" value={formatCurrency(stats.paid, currency)} tone="brand" />
        <StatCard label="Outstanding" value={formatCurrency(stats.outstanding, currency)} tone="amber" />
        <StatCard label="Overdue" value={formatCurrency(stats.overdue, currency)} tone="danger" />
      </div>

      <DataTable
        loading={loading}
        error={error}
        rows={invoices}
        columns={[
          { key: 'number', header: 'Number', render: (r) => <span className="font-mono text-xs font-bold">{r.number}</span> },
          { key: 'clientName', header: 'Client', render: (r) => <span className="font-medium">{r.clientName || '—'}</span> },
          { key: 'total', header: 'Total', align: 'right', render: (r) => formatCurrency(r.total, r.currency) },
          { key: 'amountPaid', header: 'Paid', align: 'right', render: (r) => formatCurrency(r.amountPaid, r.currency) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'dueDate', header: 'Due', render: (r) => formatDate(r.dueDate) },
          {
            key: 'actions', header: '', align: 'right',
            render: (r) =>
              ['paid'].includes(r.status) ? (
                <span className="text-xs text-ink-3">Settled</span>
              ) : (
                <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => openPay(r)}>Record payment</button>
              ),
          },
        ]}
      />

      <Modal
        open={!!payFor}
        onClose={() => setPayFor(null)}
        title={`Record payment · ${payFor?.number || ''}`}
        size="sm"
        footer={
          <>
            <button className="btn-outline" onClick={() => setPayFor(null)}>Cancel</button>
            <button className="btn-primary" onClick={submitPayment} disabled={saving}>{saving ? <Spinner /> : 'Record'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Amount</label><input className="input" type="number" value={pay.amount} onChange={(e) => setPay((p) => ({ ...p, amount: e.target.value }))} /></div>
          <div><label className="label">Method</label>
            <select className="input" value={pay.method} onChange={(e) => setPay((p) => ({ ...p, method: e.target.value }))}>
              {METHODS.map((m) => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div><label className="label">Reference</label><input className="input" value={pay.reference} onChange={(e) => setPay((p) => ({ ...p, reference: e.target.value }))} placeholder="optional" /></div>
        </div>
      </Modal>
    </div>
  );
}
