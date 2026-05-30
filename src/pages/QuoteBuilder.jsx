import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal.jsx';
import { Spinner } from '../components/ui.jsx';
import { domainApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';

const VAT_RATES = { NG: 7.5, GH: 12.5, KE: 16, ZA: 15, RW: 18 };
const TERMS = [
  ['50_50', '50% upfront, 50% on delivery'],
  ['100_upfront', '100% upfront'],
  ['on_delivery', '100% on delivery'],
  ['net_14', 'Net 14 days'],
  ['net_30', 'Net 30 days'],
  ['milestone', 'Milestone-based'],
];

export default function QuoteBuilder({ open, onClose, onCreated, clients, defaultCurrency = 'NGN' }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    clientId: '', clientName: '', title: '', currency: defaultCurrency,
    vatCountry: 'NG', discountPercent: 0, paymentTerms: '50_50',
  });
  const [lines, setLines] = useState([{ description: '', qty: 1, unitPrice: 0 }]);

  const totals = useMemo(() => {
    const subtotal = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.unitPrice) || 0), 0);
    const discount = Math.round((subtotal * (Number(form.discountPercent) || 0)) / 100 * 100) / 100;
    const afterDisc = subtotal - discount;
    const vatRate = VAT_RATES[form.vatCountry] || 0;
    const vatAmount = Math.round((afterDisc * vatRate) / 100 * 100) / 100;
    return { subtotal, discount, vatRate, vatAmount, total: afterDisc + vatAmount };
  }, [lines, form.discountPercent, form.vatCountry]);

  const setLine = (i, key, val) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, [key]: val } : l)));
  const addLine = () => setLines((ls) => [...ls, { description: '', qty: 1, unitPrice: 0 }]);
  const removeLine = (i) => setLines((ls) => (ls.length > 1 ? ls.filter((_, idx) => idx !== i) : ls));

  const onClient = (e) => {
    const id = e.target.value;
    const client = clients.find((c) => c._id === id);
    setForm((f) => ({ ...f, clientId: id, clientName: client?.name || '', currency: client?.currency || f.currency, vatCountry: client?.country || f.vatCountry }));
  };

  const save = async () => {
    if (!form.clientName.trim()) return toast.error('Pick or name a client');
    if (lines.every((l) => !l.description.trim())) return toast.error('Add at least one line item');
    setSaving(true);
    try {
      await domainApi.createQuote({ ...form, discountPercent: Number(form.discountPercent) || 0, lines: lines.map((l) => ({ ...l, qty: Number(l.qty) || 0, unitPrice: Number(l.unitPrice) || 0 })) });
      toast.success('Quote created');
      onCreated?.();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New quote"
      size="xl"
      footer={
        <>
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Spinner /> : 'Create quote'}</button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Client</label>
            <select className="input" value={form.clientId} onChange={onClient}>
              <option value="">— Select client —</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Brand identity" /></div>
        </div>

        {/* Line items */}
        <div>
          <label className="label">Line items</label>
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="flex items-center gap-2">
                <input className="input flex-1" placeholder="Description" value={l.description} onChange={(e) => setLine(i, 'description', e.target.value)} />
                <input className="input w-20" type="number" min="0" placeholder="Qty" value={l.qty} onChange={(e) => setLine(i, 'qty', e.target.value)} />
                <input className="input w-32" type="number" min="0" placeholder="Unit price" value={l.unitPrice} onChange={(e) => setLine(i, 'unitPrice', e.target.value)} />
                <button className="btn-ghost px-2 text-danger" onClick={() => removeLine(i)} aria-label="Remove"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <button className="btn-ghost mt-2 text-brand" onClick={addLine}><Plus size={16} /> Add line</button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div><label className="label">VAT country</label>
            <select className="input" value={form.vatCountry} onChange={(e) => setForm((f) => ({ ...f, vatCountry: e.target.value }))}>
              {Object.keys(VAT_RATES).map((c) => <option key={c} value={c}>{c} ({VAT_RATES[c]}%)</option>)}
            </select>
          </div>
          <div><label className="label">Discount %</label><input className="input" type="number" min="0" max="100" value={form.discountPercent} onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))} /></div>
          <div><label className="label">Payment terms</label>
            <select className="input" value={form.paymentTerms} onChange={(e) => setForm((f) => ({ ...f, paymentTerms: e.target.value }))}>
              {TERMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>

        {/* Live totals */}
        <div className="rounded-xl bg-cream p-4 text-sm dark:bg-white/[0.04]">
          <Row label="Subtotal" value={formatCurrency(totals.subtotal, form.currency)} />
          {totals.discount > 0 && <Row label={`Discount (${form.discountPercent}%)`} value={`− ${formatCurrency(totals.discount, form.currency)}`} />}
          <Row label={`VAT (${totals.vatRate}%)`} value={formatCurrency(totals.vatAmount, form.currency)} />
          <div className="mt-2 border-t border-[#e2e6df] pt-2 dark:border-white/10">
            <Row label="Total" value={formatCurrency(totals.total, form.currency)} bold />
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex items-center justify-between py-0.5 ${bold ? 'text-base font-extrabold text-ink dark:text-paper' : 'text-ink-2 dark:text-paper/80'}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
