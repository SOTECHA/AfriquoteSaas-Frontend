import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import { Logo, Spinner, FullPageLoader } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';

// Public route — does NOT use the authenticated axios flow's redirects.
export default function SignContract() {
  const { token } = useParams();
  const toast = useToast();
  const { data, loading, error } = useFetch(() => api.get(`/api/public/sign/${token}`), [token]);
  const [signer, setSigner] = useState({ signerName: '', signerEmail: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) return <FullPageLoader label="Loading contract…" />;

  const contract = data?.contract;

  const sign = async () => {
    if (!signer.signerName.trim()) return toast.error('Please enter your full name');
    setSubmitting(true);
    try {
      await api.post(`/api/public/sign/${token}`, signer);
      setDone(true);
      toast.success('Contract signed');
    } catch (err) {
      toast.error(err.message || 'Could not sign');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-[#e2e6df] bg-white px-6 py-4">
        <Logo to="#" />
      </header>
      <main className="mx-auto max-w-2xl px-6 py-12">
        {error || !contract ? (
          <div className="card text-center">
            <h1 className="text-2xl">Link not valid</h1>
            <p className="mt-2 text-sm text-ink-3">This signing link is invalid or has expired. Please ask the sender for a new one.</p>
          </div>
        ) : done || contract.status === 'signed' ? (
          <div className="card text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-3xl text-brand-dark">✓</div>
            <h1 className="text-2xl">Contract signed</h1>
            <p className="mt-2 text-sm text-ink-3">Thank you{contract.signerName ? `, ${contract.signerName}` : ''}. A copy has been recorded.</p>
          </div>
        ) : (
          <>
            <div className="card mb-6">
              <h1 className="text-3xl">{contract.title}</h1>
              {contract.value > 0 && (
                <p className="mt-1 text-lg font-bold text-brand-dark">{formatCurrency(contract.value, contract.currency)}</p>
              )}
              {contract.body && (
                <div className="mt-4 whitespace-pre-wrap border-t border-[#e2e6df] pt-4 text-sm text-ink-2">{contract.body}</div>
              )}
            </div>
            <div className="card">
              <h2 className="text-xl">Sign this agreement</h2>
              <p className="mb-4 text-sm text-ink-3">By signing, you agree to the terms above.</p>
              <div className="space-y-4">
                <div><label className="label">Full name</label><input className="input" value={signer.signerName} onChange={(e) => setSigner((s) => ({ ...s, signerName: e.target.value }))} /></div>
                <div><label className="label">Email</label><input className="input" type="email" value={signer.signerEmail} onChange={(e) => setSigner((s) => ({ ...s, signerEmail: e.target.value }))} placeholder="optional" /></div>
                <button className="btn-primary w-full" onClick={sign} disabled={submitting}>{submitting ? <Spinner /> : 'Sign contract'}</button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
