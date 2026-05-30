import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, StatusBadge } from '../components/ui.jsx';
import { DataTable, SearchInput } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { Spinner } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

const COUNTRIES = ['NG', 'GH', 'KE', 'ZA', 'RW'];

export default function Clients() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => domainApi.listClients(), []);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: 'NG', isCorporate: false });

  const clients = (data?.clients || []).filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const save = async () => {
    if (!form.name.trim()) return toast.error('Client name is required');
    setSaving(true);
    try {
      await domainApi.createClient(form);
      toast.success('Client added');
      setOpen(false);
      setForm({ name: '', email: '', phone: '', country: 'NG', isCorporate: false });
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
        title="Clients"
        subtitle="The people and companies you work with."
        action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New client</button>}
      />

      <div className="mb-4"><SearchInput value={search} onChange={setSearch} placeholder="Search clients…" /></div>

      <DataTable
        loading={loading}
        error={error}
        rows={clients}
        columns={[
          { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'email', header: 'Email', render: (r) => r.email || '—' },
          { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
          { key: 'country', header: 'Country' },
          { key: 'type', header: 'Type', render: (r) => <StatusBadge status={r.isCorporate ? 'active' : 'draft'} /> },
          { key: 'createdAt', header: 'Added', render: (r) => formatDate(r.createdAt) },
        ]}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New client"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Spinner /> : 'Add client'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Name</label><input className="input" name="name" value={form.name} onChange={onChange} placeholder="Client or company name" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Email</label><input className="input" name="email" value={form.email} onChange={onChange} placeholder="optional" /></div>
            <div><label className="label">Phone</label><input className="input" name="phone" value={form.phone} onChange={onChange} placeholder="optional" /></div>
          </div>
          <div><label className="label">Country</label>
            <select className="input" name="country" value={form.country} onChange={onChange}>
              {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-2 dark:text-paper/80">
            <input type="checkbox" name="isCorporate" checked={form.isCorporate} onChange={onChange} className="h-4 w-4 accent-brand" />
            Corporate client (may deduct WHT)
          </label>
        </div>
      </Modal>
    </div>
  );
}
