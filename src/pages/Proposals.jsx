import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, StatCard, Spinner } from '../components/ui.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';

// Active (non-terminal) stages shown as columns, in order.
const COLUMNS = [
  { key: 'draft', label: 'Draft' },
  { key: 'sent', label: 'Sent' },
  { key: 'viewed', label: 'Viewed' },
  { key: 'meeting_scheduled', label: 'Meeting' },
  { key: 'negotiating', label: 'Negotiating' },
];
// Allowed forward moves (mirrors backend ALLOWED_TRANSITIONS, simplified to the common path).
const FORWARD = {
  draft: 'sent', sent: 'viewed', viewed: 'meeting_scheduled',
  meeting_scheduled: 'negotiating', negotiating: 'won',
};

export default function Proposals() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const toast = useToast();
  const list = useFetch(() => domainApi.listProposals(), []);
  const pipeline = useFetch(() => domainApi.pipeline(), []);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState({ title: '', clientName: '', estimatedValue: '', currency });

  const proposals = list.data?.proposals || [];
  const stats = pipeline.data || {};

  const reloadAll = () => { list.reload(); pipeline.reload(); };

  const move = async (p, stage) => {
    setBusyId(p._id);
    try {
      await domainApi.moveProposal(p._id, stage);
      toast.success(`Moved to ${stage.replace(/_/g, ' ')}`);
      reloadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const create = async () => {
    if (!form.title.trim() || !form.clientName.trim()) return toast.error('Title and client are required');
    setSaving(true);
    try {
      await domainApi.createProposal({ ...form, estimatedValue: Number(form.estimatedValue) || 0 });
      toast.success('Proposal created');
      setOpen(false);
      setForm({ title: '', clientName: '', estimatedValue: '', currency });
      reloadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Proposals"
        subtitle="Your sales pipeline."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New proposal</button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active" value={stats.active ?? 0} tone="neutral" />
        <StatCard label="Win rate" value={`${stats.winRate ?? 0}%`} tone="brand" />
        <StatCard label="Weighted value" value={formatCurrency(stats.totalWeightedValue, currency)} tone="brand" />
        <StatCard label="Pipeline value" value={formatCurrency(stats.totalPipelineValue, currency)} tone="neutral" />
      </div>

      {list.loading ? (
        <div className="flex h-48 items-center justify-center"><Spinner className="text-brand" /></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = proposals.filter((p) => p.stage === col.key);
            return (
              <div key={col.key} className="rounded-xl bg-cream/60 p-3 dark:bg-white/[0.03]">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-ink-2 dark:text-paper/80">{col.label}</h3>
                  <span className="badge bg-white text-ink-3 dark:bg-white/10">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((p) => (
                    <div key={p._id} className="card p-3">
                      <p className="text-sm font-bold text-ink dark:text-paper">{p.title}</p>
                      <p className="truncate text-xs text-ink-3">{p.clientName}</p>
                      <p className="mt-1 text-sm font-extrabold text-brand-dark dark:text-brand">{formatCurrency(p.estimatedValue, p.currency)}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-[11px] text-ink-3">{p.estimatedProbability}% likely</span>
                        {FORWARD[p.stage] && (
                          busyId === p._id ? <Spinner className="text-brand" /> : (
                            <button className="flex items-center gap-0.5 text-[11px] font-bold text-brand hover:underline" onClick={() => move(p, FORWARD[p.stage])}>
                              {FORWARD[p.stage] === 'won' ? 'Win' : 'Advance'} <ChevronRight size={12} />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && <p className="px-1 py-4 text-center text-xs text-ink-3">Empty</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New proposal"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Website rebuild" /></div>
          <div><label className="label">Client name</label><input className="input" value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} /></div>
          <div><label className="label">Estimated value</label><input className="input" type="number" value={form.estimatedValue} onChange={(e) => setForm((f) => ({ ...f, estimatedValue: e.target.value }))} /></div>
        </div>
      </Modal>
    </div>
  );
}
