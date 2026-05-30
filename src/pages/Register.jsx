import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../layouts/AuthShell.jsx';
import { Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const COUNTRIES = [
  { code: 'NG', label: 'Nigeria', currency: 'NGN' },
  { code: 'GH', label: 'Ghana', currency: 'GHS' },
  { code: 'KE', label: 'Kenya', currency: 'KES' },
  { code: 'ZA', label: 'South Africa', currency: 'ZAR' },
  { code: 'RW', label: 'Rwanda', currency: 'RWF' },
];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullname: '', email: '', password: '', companyName: '', country: 'NG',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.fullname.trim()) e.fullname = 'Required';
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'At least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const currency = COUNTRIES.find((c) => c.code === form.country)?.currency || 'NGN';
      await register({ ...form, currency });
      toast.success('Account created — welcome to AfriQuote!');
      navigate('/app', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start quoting, invoicing and tracking in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Full name" name="fullname" value={form.fullname} onChange={onChange} error={errors.fullname} placeholder="Ada Okafor" />
        <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} placeholder="you@company.com" />
        <Field label="Business name" name="companyName" value={form.companyName} onChange={onChange} placeholder="Okafor Studio (optional)" />
        <div>
          <label className="label" htmlFor="country">Country</label>
          <select id="country" name="country" className="input" value={form.country} onChange={onChange}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.label} ({c.currency})</option>
            ))}
          </select>
        </div>
        <Field label="Password" name="password" type="password" value={form.password} onChange={onChange} error={errors.password} placeholder="At least 8 characters" />
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Spinner /> : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

function Field({ label, error, ...props }) {
  return (
    <div>
      <label className="label" htmlFor={props.name}>{label}</label>
      <input id={props.name} className="input" {...props} />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
