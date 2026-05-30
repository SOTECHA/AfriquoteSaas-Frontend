import { useState } from 'react';
import { PageHeader, StatusBadge, Spinner } from '../components/ui.jsx';
import { DataTable, SearchInput } from '../components/DataTable.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { superAdminApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

export default function Admins() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useFetch(() => superAdminApi.listAdmins({ search, limit: 50 }), [search]);
  const [busyId, setBusyId] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const admins = data?.admins || [];

  const toggleStatus = async (a) => {
    const next = a.status === 'suspended' ? 'active' : 'suspended';
    setBusyId(a._id);
    try {
      await superAdminApi.updateAdmin(a._id, { status: next });
      toast.success(`Admin ${next}`);
      reload();
    } catch (err) { toast.error(err.message); } finally { setBusyId(null); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await superAdminApi.deleteAdmin(confirmDel._id);
      toast.success('Admin removed');
      setConfirmDel(null);
      reload();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Admins" subtitle="Company account owners across all tenants." />
      <div className="mb-4"><SearchInput value={search} onChange={setSearch} placeholder="Search admins…" /></div>

      <DataTable
        loading={loading}
        error={error}
        rows={admins}
        columns={[
          { key: 'fullname', header: 'Name', render: (r) => <span className="font-medium">{r.fullname}</span> },
          { key: 'email', header: 'Email' },
          { key: 'company', header: 'Company', render: (r) => r.companyId?.companyName || '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'lastLoginAt', header: 'Last login', render: (r) => formatDate(r.lastLoginAt) },
          {
            key: 'actions', header: '', align: 'right',
            render: (r) =>
              busyId === r._id ? <Spinner className="text-brand" /> : (
                <div className="flex justify-end gap-1">
                  <button className="btn-ghost px-2 py-1 text-xs" onClick={() => toggleStatus(r)}>{r.status === 'suspended' ? 'Reactivate' : 'Suspend'}</button>
                  <button className="btn-ghost px-2 py-1 text-xs text-danger" onClick={() => setConfirmDel(r)}>Delete</button>
                </div>
              ),
          },
        ]}
      />

      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={remove}
        title="Delete admin?"
        message={`This permanently removes ${confirmDel?.fullname}'s account. This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={saving}
      />
    </div>
  );
}
