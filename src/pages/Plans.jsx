import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, StatusBadge, Spinner, EmptyState } from '../components/ui.jsx';
import { Modal, ConfirmDialog } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { superAdminApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';

export default function Plans() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => superAdminApi.listPlans(), []);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const [form, setForm] = useState({ planName: '', slug: '', price: '', duration: 30, currency: 'NGN', features: '' });

  const plans = data?.plans || [];

  const create = async () => {
    if (!form.planName.trim() || !form.slug.trim()) return toast.error('Name and slug are required');
    setSaving(true);
    try {
      await superAdminApi.createPlan({
        ...form,
        price: Number(form.price) || 0,
        duration: Number(form.duration) || 30,
        features: form.features.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      toast.success('Plan created');
      setOpen(false);
      setForm({ planName: '', slug: '', price: '', duration: 30, currency: 'NGN', features: '' });
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const archive = async () => {
    setSaving(true);
    try {
      await superAdminApi.deletePlan(confirmDel._id);
      toast.success('Plan archived');
      setConfirmDel(null);
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        title="Plans"
        subtitle="Subscription tiers offered to companies."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New plan</button>}
      />

      {loading ? (
        <div className="flex h-48 items-center justify-center"><Spinner className="text-brand" /></div>
      ) : error ? (
        <EmptyState title="Couldn't load plans" message={error} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => (
            <div key={p._id} className="card flex flex-col">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xl">{p.planName}</h3>
                {p.status === 'archived' && <StatusBadge status="expired" />}
              </div>
              <p className="text-3xl font-extrabold text-brand-dark dark:text-brand">{formatCurrency(p.price, p.currency)}</p>
              <p className="mb-3 text-xs text-ink-3">{p.duration === 0 ? 'Perpetual' : `per ${p.duration} days`}</p>
              <ul className="flex-1 space-y-1 text-sm text-ink-2 dark:text-paper/80">
                {(p.features || []).map((f, i) => <li key={i}>• {f}</li>)}
              </ul>
              {p.status !== 'archived' && (
                <button className="btn-ghost mt-4 self-start px-2 py-1 text-xs text-danger" onClick={() => setConfirmDel(p)}>Archive</button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New plan"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Name</label><input className="input" value={form.planName} onChange={(e) => setForm((f) => ({ ...f, planName: e.target.value }))} /></div>
            <div><label className="label">Slug</label><input className="input" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() }))} placeholder="e.g. growth" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Price</label><input className="input" type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} /></div>
            <div><label className="label">Currency</label>
              <select className="input" value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}>
                {['NGN', 'GHS', 'KES', 'ZAR', 'RWF', 'USD'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><label className="label">Days</label><input className="input" type="number" value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} /></div>
          </div>
          <div><label className="label">Features (one per line)</label>
            <textarea className="input min-h-[90px]" value={form.features} onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))} placeholder={'Unlimited quotes\nPriority support'} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={archive}
        title="Archive plan?"
        message={`"${confirmDel?.planName}" will be hidden from new assignments. Existing subscriptions keep their snapshot.`}
        confirmLabel="Archive"
        danger
        loading={saving}
      />
    </div>
  );
}
