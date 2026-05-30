import { useState } from 'react';
import { Plus, Link2, Copy } from 'lucide-react';
import { PageHeader, StatusBadge, Spinner } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

export default function Contracts() {
  const { company } = useAuth();
  const currency = company?.currency || 'NGN';
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => domainApi.listContracts(), []);
  const templates = useFetch(() => domainApi.contractTemplates(), []);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [signLink, setSignLink] = useState(null);
  const [form, setForm] = useState({ title: '', clientName: '', value: '', template: 'freelance-soa', revisionRoundsAllowed: 2 });

  const contracts = data?.contracts || [];

  const create = async () => {
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true);
    try {
      await domainApi.createContract({ ...form, value: Number(form.value) || 0, currency });
      toast.success('Contract created');
      setOpen(false);
      setForm({ title: '', clientName: '', value: '', template: 'freelance-soa', revisionRoundsAllowed: 2 });
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const send = async (c) => {
    setBusyId(c._id);
    try {
      const res = await domainApi.sendContract(c._id);
      const link = `${window.location.origin}${res.signingLink}`;
      setSignLink(link);
      toast.success('Contract sent — share the signing link');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const copyLink = () => {
    navigator.clipboard?.writeText(signLink);
    toast.success('Link copied');
  };

  return (
    <div>
      <PageHeader
        title="Contracts"
        subtitle="Draft, send for e-signature, and track agreements."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New contract</button>}
      />

      <DataTable
        loading={loading}
        error={error}
        rows={contracts}
        columns={[
          { key: 'title', header: 'Title', render: (r) => <span className="font-medium">{r.title}</span> },
          { key: 'clientName', header: 'Client', render: (r) => r.clientName || '—' },
          { key: 'value', header: 'Value', align: 'right', render: (r) => formatCurrency(r.value, r.currency) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'signerName', header: 'Signed by', render: (r) => r.signerName || '—' },
          { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
          {
            key: 'actions', header: '', align: 'right',
            render: (r) =>
              busyId === r._id ? <Spinner className="text-brand" /> :
              ['draft'].includes(r.status) ? (
                <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => send(r)}><Link2 size={13} /> Send</button>
              ) : r.status === 'signed' ? (
                <span className="text-xs text-brand-dark">✓ Signed</span>
              ) : (
                <span className="text-xs text-ink-3">Awaiting signature</span>
              ),
          },
        ]}
      />

      {/* Create modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New contract"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Service Agreement" /></div>
          <div><label className="label">Client name</label><input className="input" value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Value</label><input className="input" type="number" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} /></div>
            <div><label className="label">Revision rounds</label><input className="input" type="number" min="0" value={form.revisionRoundsAllowed} onChange={(e) => setForm((f) => ({ ...f, revisionRoundsAllowed: Number(e.target.value) }))} /></div>
          </div>
          <div><label className="label">Template</label>
            <select className="input" value={form.template} onChange={(e) => setForm((f) => ({ ...f, template: e.target.value }))}>
              {(templates.data?.templates || [{ id: 'freelance-soa', name: 'Freelance Service Agreement' }]).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Signing link modal */}
      <Modal open={!!signLink} onClose={() => setSignLink(null)} title="Signing link ready" size="md"
        footer={<button className="btn-primary" onClick={() => setSignLink(null)}>Done</button>}>
        <p className="mb-3 text-sm text-ink-2 dark:text-paper/80">Share this link with your client to collect their signature:</p>
        <div className="flex items-center gap-2 rounded-xl border border-[#e2e6df] bg-cream p-3 dark:border-white/10 dark:bg-white/5">
          <code className="flex-1 truncate text-xs">{signLink}</code>
          <button className="btn-ghost px-2 text-brand" onClick={copyLink}><Copy size={16} /></button>
        </div>
      </Modal>
    </div>
  );
}
