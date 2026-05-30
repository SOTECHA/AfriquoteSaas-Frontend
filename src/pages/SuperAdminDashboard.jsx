import { Building2, Users, CircleDollarSign, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PageHeader, StatCard, Spinner, EmptyState, StatusBadge } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { superAdminApi } from '../api/services.js';
import { formatCurrency, formatNumber, formatDate } from '../utils/format.js';

const PIE_COLORS = ['#1D9E75', '#0F6E56', '#c47f1a', '#7a8c7c', '#3d4a3f'];

export default function SuperAdminDashboard() {
  const { data, loading, error } = useFetch(() => superAdminApi.dashboard(), []);
  const expiry = useFetch(() => superAdminApi.expiryNotifications(), []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="text-brand" />
      </div>
    );
  }
  if (error) return <EmptyState title="Couldn't load the console" message={error} />;

  const { stats, revenue } = data;
  const byPlan = (revenue?.byPlan || []).map((p) => ({ name: p._id, value: p.revenue, count: p.count }));

  return (
    <div>
      <PageHeader title="Platform overview" subtitle="Everything across all tenants." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Companies" value={formatNumber(stats?.totalCompanies)} hint={`${formatNumber(stats?.activeCompanies)} active`} icon={Building2} />
        <StatCard label="Admins" value={formatNumber(stats?.totalAdmins)} hint="Across all companies" icon={Users} />
        <StatCard label="MRR" value={formatCurrency(revenue?.mrr, 'NGN')} hint="Active subscriptions" icon={CircleDollarSign} tone="brand" />
        <StatCard label="Expiring soon" value={formatNumber(stats?.expiringSoon)} hint="Within 7 days" icon={AlertTriangle} tone="amber" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue by plan */}
        <div className="card">
          <h3 className="mb-4 text-xl">Revenue by plan</h3>
          {byPlan.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-3">No paying subscriptions yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={byPlan} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}>
                  {byPlan.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e6df', fontSize: 13 }}
                  formatter={(v, n) => [formatCurrency(v, 'NGN'), n]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expiry alerts */}
        <div className="card">
          <h3 className="mb-1 text-xl">Expiry alerts</h3>
          <p className="mb-4 text-sm text-ink-3">Subscriptions ending within 14 days</p>
          {expiry.loading ? (
            <div className="flex h-40 items-center justify-center"><Spinner className="text-brand" /></div>
          ) : (expiry.data?.notifications || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-3">No upcoming expiries.</p>
          ) : (
            <ul className="space-y-3">
              {expiry.data.notifications.slice(0, 6).map((n) => (
                <li key={n.companyId} className="flex items-center justify-between gap-2 border-b border-[#e2e6df] pb-2 last:border-0 dark:border-white/10">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{n.companyName}</p>
                    <p className="text-xs text-ink-3">{n.plan || 'No plan'} · {formatDate(n.expiryDate)}</p>
                  </div>
                  {n.expired ? <StatusBadge status="expired" /> : (
                    <span className="badge bg-amber-light text-amber">{n.daysToExpiry}d left</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
