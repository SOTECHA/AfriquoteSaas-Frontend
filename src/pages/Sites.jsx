import { useState } from 'react';
import { Plus, HardHat } from 'lucide-react';
import { PageHeader, StatCard, StatusBadge, Spinner, EmptyState } from '../components/ui.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Sites() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => domainApi.listSites(), []);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', location: '', status: 'active' });

  const sites = data?.sites || [];
  const stats = data?.stats || {};

  const create = async () => {
    if (!form.name.trim()) return toast.error('Site name is required');
    setSaving(true);
    try {
      await domainApi.createSite(form);
      toast.success('Site created');
      setOpen(false);
      setForm({ name: '', location: '', status: 'active' });
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Sites"
        subtitle="Monitor projects, tasks, and progress."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New site</button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total sites" value={stats.total ?? 0} tone="neutral" />
        <StatCard label="Active" value={stats.active ?? 0} tone="brand" />
        <StatCard label="Tasks" value={stats.totalTasks ?? 0} tone="neutral" />
        <StatCard label="Overdue tasks" value={stats.overdueTasks ?? 0} tone="danger" />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center"><Spinner className="text-brand" /></div>
      ) : error ? (
        <EmptyState title="Couldn't load sites" message={error} />
      ) : sites.length === 0 ? (
        <EmptyState title="No sites yet" message="Create your first project site to start tracking tasks and progress." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sites.map((s) => (
            <div key={s._id} className="card">
              <div className="mb-3 flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand-dark"><HardHat size={20} /></span>
                <StatusBadge status={s.status} />
              </div>
              <h3 className="text-lg">{s.name}</h3>
              <p className="text-sm text-ink-3">{s.location || 'No location set'}</p>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-ink-3">
                  <span>Progress</span><span>{s.progress || 0}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-cream dark:bg-white/10">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${s.progress || 0}%` }} />
                </div>
              </div>
              <p className="mt-3 text-xs text-ink-3">{(s.tasks || []).length} tasks · {(s.milestones || []).length} milestones</p>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New site"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Site name</label><input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Lekki Phase 1 Build" /></div>
          <div><label className="label">Location</label><input className="input" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="optional" /></div>
          <div><label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              {['planning', 'active', 'on_hold', 'completed'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
