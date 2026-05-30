import { useState } from 'react';
import { Plus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { PageHeader, StatCard, Spinner } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

const CATEGORIES = ['software', 'equipment', 'operations', 'travel', 'marketing', 'professional_fees', 'utilities', 'infrastructure', 'other'];

export default function CashFlow() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const toast = useToast();
  const overview = useFetch(() => domainApi.cashflow(), []);
  const forecast = useFetch(() => domainApi.cashflowForecast(6), []);
  const expenses = useFetch(() => domainApi.listExpenses(), []);
  const health = useFetch(() => domainApi.health(), []);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', category: 'operations' });

  const o = overview.data || {};
  const tm = o.thisMonth || {};
  const chartData = (forecast.data?.forecast || []).map((p) => ({ name: `W${p.week}`, In: p.expectedIn, Out: p.expectedOut, Net: p.net }));

  const addExpense = async () => {
    if (!form.description.trim()) return toast.error('Description required');
    if (!Number(form.amount)) return toast.error('Amount required');
    setSaving(true);
    try {
      await domainApi.addExpense({ ...form, amount: Number(form.amount), currency });
      toast.success('Expense added');
      setOpen(false);
      setForm({ description: '', amount: '', category: 'operations' });
      expenses.reload();
      overview.reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        title="Cash flow"
        subtitle="Money in, money out, and what's coming."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Add expense</button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="In (this month)" value={formatCurrency(tm.in, currency)} tone="brand" />
        <StatCard label="Out (this month)" value={formatCurrency(tm.out, currency)} tone="amber" />
        <StatCard label="Net" value={formatCurrency(tm.net, currency)} tone={tm.net >= 0 ? 'brand' : 'danger'} hint={tm.vsLastMonth != null ? `${tm.vsLastMonth >= 0 ? '+' : ''}${tm.vsLastMonth}% vs last month` : ''} />
        <StatCard label="Outstanding" value={formatCurrency(o.outstanding, currency)} tone="neutral" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h3 className="mb-4 text-xl">6-week forecast</h3>
          {forecast.loading ? (
            <div className="flex h-56 items-center justify-center"><Spinner className="text-brand" /></div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e6df" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7a8c7c' }} />
                <YAxis tick={{ fontSize: 11, fill: '#7a8c7c' }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e6df', fontSize: 13 }} formatter={(v) => formatCurrency(v, currency)} />
                <Line type="monotone" dataKey="In" stroke="#1D9E75" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Out" stroke="#c47f1a" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Net" stroke="#0F6E56" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Health score */}
        <div className="card">
          <h3 className="mb-1 text-xl">Business health</h3>
          {health.loading ? (
            <div className="flex h-40 items-center justify-center"><Spinner className="text-brand" /></div>
          ) : health.data ? (
            <>
              <div className="my-3 text-center">
                <p className="text-5xl font-extrabold text-brand-dark dark:text-brand">{health.data.overall}</p>
                <p className="text-sm text-ink-3">{health.data.grade}</p>
              </div>
              <div className="space-y-2">
                {Object.entries(health.data.dimensions || {}).map(([k, v]) => (
                  <div key={k}>
                    <div className="mb-0.5 flex justify-between text-xs text-ink-3">
                      <span className="capitalize">{k.replace(/([A-Z])/g, ' $1')}</span><span>{v}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-cream dark:bg-white/10">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <h3 className="mb-3 mt-6 text-xl">Recent expenses</h3>
      <DataTable
        loading={expenses.loading}
        error={expenses.error}
        rows={expenses.data?.expenses || []}
        columns={[
          { key: 'description', header: 'Description', render: (r) => <span className="font-medium">{r.description}</span> },
          { key: 'category', header: 'Category', render: (r) => <span className="capitalize">{r.category.replace(/_/g, ' ')}</span> },
          { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatCurrency(r.amount, r.currency) },
          { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
        ]}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add expense"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={addExpense} disabled={saving}>{saving ? <Spinner /> : 'Add'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Description</label><input className="input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Amount</label><input className="input" type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} /></div>
            <div><label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
