import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthShell from '../layouts/AuthShell.jsx';
import { Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.fullname.split(' ')[0]}`);
      const dest =
        location.state?.from?.pathname || (user.role === 'super_admin' ? '/super-admin' : '/app');
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your AfriQuote workspace."
      footer={
        <>
          New to AfriQuote?{' '}
          <Link to="/register" className="font-bold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email"
            className="input" value={form.email} onChange={onChange} placeholder="you@company.com" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="label mb-0" htmlFor="password">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-brand hover:underline">
              Forgot?
            </Link>
          </div>
          <input id="password" name="password" type="password" required autoComplete="current-password"
            className="input" value={form.password} onChange={onChange} placeholder="••••••••" />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Spinner /> : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}
