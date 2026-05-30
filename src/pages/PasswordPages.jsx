import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../layouts/AuthShell.jsx';
import { Spinner } from '../components/ui.jsx';
import { authApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await authApi.forgotPassword(email);
      setSent(true);
      if (data?.resetToken) setDevToken(data.resetToken); // dev convenience
      toast.success('If that email exists, a reset link is on its way.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send a reset link."
      footer={<Link to="/login" className="font-bold text-brand hover:underline">Back to sign in</Link>}
    >
      {sent ? (
        <div className="card">
          <p className="text-sm text-ink-2 dark:text-paper/80">
            Check your inbox for a reset link. It expires in one hour.
          </p>
          {devToken && (
            <Link to={`/reset-password?token=${devToken}`} className="btn-outline mt-4 w-full">
              Continue (dev link)
            </Link>
          )}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <Spinner /> : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return toast.error('Password must be at least 8 characters');
    if (password !== confirm) return toast.error('Passwords do not match');
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      toast.success('Password reset — please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Enter and confirm your new password.">
      {!token ? (
        <div className="card text-sm text-ink-2">
          This reset link is missing its token. Please request a new one from the{' '}
          <Link to="/forgot-password" className="font-bold text-brand hover:underline">forgot password</Link> page.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="password">New password</label>
            <input id="password" type="password" required className="input"
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          <div>
            <label className="label" htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" required className="input"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter password" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <Spinner /> : 'Reset password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
