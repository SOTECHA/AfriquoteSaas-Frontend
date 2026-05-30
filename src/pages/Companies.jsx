import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, StatusBadge, Spinner } from '../components/ui.jsx';
import { DataTable, SearchInput } from '../components/DataTable.jsx';
import { Modal, ConfirmDialog } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { superAdminApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

export default function Companies() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useFetch(() => superAdminApi.listCompanies({ search, limit: 50 }), [search]);
  const plans = useFetch(() => superAdminApi.listPlans(), []);
  const [createOpen, setCreateOpen] = useState(false);
  const [assignFor, setAssignFor] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [planId, setPlanId] = useState('');
  const [form, setForm] = useState({ companyName: '', companyEmail: '', adminFullname: '', adminEmail: '', adminPassword: '', country: 'NG', planSlug: '' });

  const companies = data?.companies || [];
  const planList = plans.data?.plans || [];

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const create = async () => {
    const req = ['companyName', 'companyEmail', 'adminFullname', 'adminEmail', 'adminPassword'];
    if (req.some((k) => !form[k]?.trim())) return toast.error('Fill all required fields');
    if (form.adminPassword.length < 8) return toast.error('Password must be at least 8 characters');
    setSaving(true);
    try {
      await superAdminApi.createCompany(form);
      toast.success('Company & admin created');
      setCreateOpen(false);
      setForm({ companyName: '', companyEmail: '', adminFullname: '', adminEmail: '', adminPassword: '', country: 'NG', planSlug: '' });
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const toggleStatus = async (c) => {
    const next = c.status === 'suspended' ? 'active' : 'suspended';
    setBusyId(c._id);
    try {
      await superAdminApi.setCompanyStatus(c._id, next);
      toast.success(`Company ${next}`);
      reload();
    } catch (err) { toast.error(err.message); } finally { setBusyId(null); }
  };

  const assignPlan = async () => {
    if (!planId) return toast.error('Pick a plan');
    setSaving(true);
    try {
      await superAdminApi.assignPlan(assignFor._id, planId);
      toast.success('Plan assigned');
      setAssignFor(null);
      setPlanId('');
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await superAdminApi.deleteCompany(confirmDel._id);
      toast.success('Company removed');
      setConfirmDel(null);
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        title="Companies"
        subtitle="Every tenant on the platform."
        action={<button className="btn-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New company</button>}
      />

      <div className="mb-4"><SearchInput value={search} onChange={setSearch} placeholder="Search companies…" /></div>

      <DataTable
        loading={loading}
        error={error}
        rows={companies}
        columns={[
          { key: 'companyName', header: 'Company', render: (r) => <span className="font-medium">{r.companyName}</span> },
          { key: 'companyEmail', header: 'Email' },
          { key: 'plan', header: 'Plan', render: (r) => r.subscriptionPlan?.planName || '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'expiryDate', header: 'Expires', render: (r) => formatDate(r.expiryDate) },
          { key: 'createdAt', header: 'Joined', render: (r) => formatDate(r.createdAt) },
          {
            key: 'actions', header: '', align: 'right',
            render: (r) =>
              busyId === r._id ? <Spinner className="text-brand" /> : (
                <div className="flex justify-end gap-1">
                  <button className="btn-ghost px-2 py-1 text-xs text-brand" onClick={() => setAssignFor(r)}>Plan</button>
                  <button className="btn-ghost px-2 py-1 text-xs" onClick={() => toggleStatus(r)}>{r.status === 'suspended' ? 'Reactivate' : 'Suspend'}</button>
                  <button className="btn-ghost px-2 py-1 text-xs text-danger" onClick={() => setConfirmDel(r)}>Delete</button>
                </div>
              ),
          },
        ]}
      />

      {/* Create company */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New company"
        size="lg"
        footer={
          <>
            <button className="btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-3">Creates the company and its first admin account in one step.</p>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Company name *</label><input className="input" name="companyName" value={form.companyName} onChange={onChange} /></div>
            <div><label className="label">Company email *</label><input className="input" name="companyEmail" value={form.companyEmail} onChange={onChange} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Country</label>
              <select className="input" name="country" value={form.country} onChange={onChange}>
                {['NG', 'GH', 'KE', 'ZA', 'RW'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><label className="label">Initial plan</label>
              <select className="input" name="planSlug" value={form.planSlug} onChange={onChange}>
                <option value="">— None —</option>
                {planList.map((p) => <option key={p._id} value={p.slug}>{p.planName}</option>)}
              </select>
            </div>
          </div>
          <hr className="border-[#e2e6df] dark:border-white/10" />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Admin name *</label><input className="input" name="adminFullname" value={form.adminFullname} onChange={onChange} /></div>
            <div><label className="label">Admin email *</label><input className="input" name="adminEmail" value={form.adminEmail} onChange={onChange} /></div>
          </div>
          <div><label className="label">Admin password *</label><input className="input" type="password" name="adminPassword" value={form.adminPassword} onChange={onChange} placeholder="At least 8 characters" /></div>
        </div>
      </Modal>

      {/* Assign plan */}
      <Modal
        open={!!assignFor}
        onClose={() => setAssignFor(null)}
        title={`Assign plan · ${assignFor?.companyName || ''}`}
        size="sm"
        footer={
          <>
            <button className="btn-outline" onClick={() => setAssignFor(null)}>Cancel</button>
            <button className="btn-primary" onClick={assignPlan} disabled={saving}>{saving ? <Spinner /> : 'Assign'}</button>
          </>
        }
      >
        <label className="label">Plan</label>
        <select className="input" value={planId} onChange={(e) => setPlanId(e.target.value)}>
          <option value="">— Select plan —</option>
          {planList.map((p) => <option key={p._id} value={p._id}>{p.planName} · {p.price}/{p.duration}d</option>)}
        </select>
      </Modal>

      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={remove}
        title="Delete company?"
        message={`This permanently removes "${confirmDel?.companyName}", its admins, and subscriptions. This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={saving}
      />
    </div>
  );
}
