import { useState } from 'react';
import { PageHeader, Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { authApi } from '../api/services.js';

export default function Settings() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const [fullname, setFullname] = useState(user?.fullname || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { fullname };
      if (password) payload.password = password;
      await authApi.updateProfile(payload);
      toast.success('Profile updated');
      setPassword('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" subtitle="Manage your profile and preferences." />

      <form onSubmit={onSave} className="card space-y-4">
        <h3 className="text-lg">Profile</h3>
        <div>
          <label className="label" htmlFor="fullname">Full name</label>
          <input id="fullname" className="input" value={fullname} onChange={(e) => setFullname(e.target.value)} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input opacity-60" value={user?.email || ''} disabled />
        </div>
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input id="password" type="password" className="input" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Leave blank to keep current" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Spinner /> : 'Save changes'}
        </button>
      </form>

      <div className="card mt-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg">Appearance</h3>
          <p className="text-sm text-ink-3">Switch between light and dark mode.</p>
        </div>
        <button onClick={toggle} className="btn-outline">
          {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
        </button>
      </div>
    </div>
  );
}
