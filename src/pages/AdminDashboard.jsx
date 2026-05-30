import { FileText, ReceiptText, Wallet, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { PageHeader, StatCard, Spinner, EmptyState } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatNumber } from '../utils/format.js';

export default function AdminDashboard() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const { data, loading, error } = useFetch(() => domainApi.dashboard(), []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="text-brand" />
      </div>
    );
  }
  if (error) {
    return <EmptyState title="Couldn't load your dashboard" message={error} />;
  }

  const { quotes, invoices, cashflow, pipeline, sites } = data;
  const funnel = (pipeline?.funnel || []).filter((f) => f.order < 5 && f.count > 0);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`Here's how ${company?.companyName || 'your business'} is doing.`} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Quotes" value={formatNumber(quotes?.count)} hint={`${formatNumber(quotes?.accepted)} accepted`} icon={FileText} />
        <StatCard label="Invoices" value={formatNumber(invoices?.count)} hint={`${formatCurrency(invoices?.paid, currency)} paid`} icon={ReceiptText} />
        <StatCard label="Outstanding" value={formatCurrency(invoices?.outstanding, currency)} hint="Awaiting payment" icon={Wallet} tone="amber" />
        <StatCard
          label="This month (net)"
          value={formatCurrency(cashflow?.thisMonth?.net, currency)}
          hint={cashflow?.thisMonth?.vsLastMonth != null ? `${cashflow.thisMonth.vsLastMonth >= 0 ? '+' : ''}${cashflow.thisMonth.vsLastMonth}% vs last month` : 'In − out'}
          icon={TrendingUp}
          tone={cashflow?.thisMonth?.net >= 0 ? 'brand' : 'danger'}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pipeline funnel */}
        <div className="card lg:col-span-2">
          <h3 className="mb-1 text-xl">Active pipeline</h3>
          <p className="mb-4 text-sm text-ink-3">
            {formatCurrency(pipeline?.totalWeightedValue, currency)} weighted · {formatNumber(pipeline?.active)} active proposals
          </p>
          {funnel.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-3">No active proposals yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={funnel} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7a8c7c' }} interval={0} />
                <YAxis tick={{ fontSize: 11, fill: '#7a8c7c' }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(29,158,117,0.08)' }}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e6df', fontSize: 13 }}
                  formatter={(v, n) => [n === 'count' ? `${v} proposals` : formatCurrency(v, currency), n === 'count' ? 'Count' : 'Value']}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {funnel.map((_, i) => (
                    <Cell key={i} fill="#1D9E75" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Overdue invoices */}
        <div className="card">
          <h3 className="mb-1 flex items-center gap-2 text-xl">
            <AlertCircle size={18} className="text-danger" /> Overdue
          </h3>
          <p className="mb-4 text-sm text-ink-3">Invoices past their due date</p>
          {(cashflow?.overdueInvoices || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-3">Nothing overdue. Nice.</p>
          ) : (
            <ul className="space-y-3">
              {cashflow.overdueInvoices.slice(0, 5).map((inv) => (
                <li key={inv.id} className="flex items-center justify-between gap-2 border-b border-[#e2e6df] pb-2 last:border-0 dark:border-white/10">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{inv.clientName || inv.number}</p>
                    <p className="text-xs text-danger">{inv.daysOverdue}d overdue</p>
                  </div>
                  <span className="text-sm font-bold">{formatCurrency(inv.amount, currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active sites" value={formatNumber(sites?.active)} hint={`${formatNumber(sites?.overdueTasks)} overdue tasks`} tone="neutral" />
        <StatCard label="Win rate" value={`${pipeline?.winRate ?? 0}%`} hint={`${formatNumber(pipeline?.won)} won`} tone="neutral" />
        <StatCard label="Pipeline value" value={formatCurrency(pipeline?.totalPipelineValue, currency)} hint="Unweighted" tone="neutral" />
      </div>
    </div>
  );
}
