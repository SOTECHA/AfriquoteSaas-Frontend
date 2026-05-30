import { useState } from 'react';
import { PageHeader, StatusBadge, Spinner, EmptyState } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

const COUNTRIES = ['NG', 'GH', 'KE', 'ZA', 'RW'];
const WHT_TYPES = ['services', 'rent', 'dividends', 'construction', 'interest'];

export default function TaxCentre() {
  const toast = useToast();
  const [country, setCountry] = useState('NG');
  const deadlines = useFetch(() => domainApi.taxDeadlines(country), [country]);

  const [vatAmt, setVatAmt] = useState('');
  const [vatRes, setVatRes] = useState(null);
  const [whtAmt, setWhtAmt] = useState('');
  const [whtType, setWhtType] = useState('services');
  const [whtRes, setWhtRes] = useState(null);

  const calcVat = async () => {
    if (!Number(vatAmt)) return toast.error('Enter an amount');
    try { setVatRes(await domainApi.calcVat(Number(vatAmt), country)); } catch (e) { toast.error(e.message); }
  };
  const calcWht = async () => {
    if (!Number(whtAmt)) return toast.error('Enter an amount');
    try { setWhtRes(await domainApi.calcWht(Number(whtAmt), country, whtType)); } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <PageHeader
        title="Tax centre"
        subtitle="VAT & WHT calculators and filing deadlines."
        action={
          <select className="input w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* VAT calculator */}
        <div className="card">
          <h3 className="mb-3 text-xl">VAT calculator</h3>
          <div className="flex gap-2">
            <input className="input flex-1" type="number" placeholder="Amount (excl. VAT)" value={vatAmt} onChange={(e) => setVatAmt(e.target.value)} />
            <button className="btn-primary" onClick={calcVat}>Calculate</button>
          </div>
          {vatRes && (
            <div className="mt-4 rounded-xl bg-cream p-4 text-sm dark:bg-white/[0.04]">
              <Row label={`VAT (${vatRes.rate}%)`} value={vatRes.vatAmount?.toLocaleString()} />
              <Row label="Total incl. VAT" value={vatRes.total?.toLocaleString()} bold />
            </div>
          )}
        </div>

        {/* WHT calculator */}
        <div className="card">
          <h3 className="mb-3 text-xl">Withholding tax</h3>
          <div className="flex gap-2">
            <input className="input flex-1" type="number" placeholder="Amount" value={whtAmt} onChange={(e) => setWhtAmt(e.target.value)} />
            <select className="input w-auto" value={whtType} onChange={(e) => setWhtType(e.target.value)}>
              {WHT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button className="btn-primary" onClick={calcWht}>Calculate</button>
          </div>
          {whtRes && (
            <div className="mt-4 rounded-xl bg-cream p-4 text-sm dark:bg-white/[0.04]">
              {whtRes.applicable ? (
                <>
                  <Row label={`${whtRes.name} (${whtRes.rate}%)`} value={whtRes.whtAmount?.toLocaleString()} />
                  <Row label="Net payable" value={whtRes.netPayable?.toLocaleString()} bold />
                </>
              ) : (
                <p className="text-ink-3">No WHT applies for this type in {country}.</p>
              )}
            </div>
          )}
        </div>
      </div>

      <h3 className="mb-3 text-xl">Upcoming filing deadlines · {country}</h3>
      {deadlines.loading ? (
        <div className="flex h-32 items-center justify-center"><Spinner className="text-brand" /></div>
      ) : (deadlines.data?.deadlines || []).length === 0 ? (
        <EmptyState title="No upcoming deadlines" message="No filing deadlines found for this country this year." />
      ) : (
        <DataTable
          rows={deadlines.data.deadlines}
          keyField="dueFormatted"
          columns={[
            { key: 'label', header: 'Filing', render: (r) => <span className="font-medium">{r.label}</span> },
            { key: 'type', header: 'Type' },
            { key: 'authority', header: 'Authority' },
            { key: 'dueFormatted', header: 'Due', render: (r) => formatDate(r.due) },
            { key: 'daysRemaining', header: 'In', render: (r) => <StatusBadge status={r.isUrgent ? 'overdue' : 'sent'} />, },
            { key: 'days', header: '', render: (r) => <span className="text-xs text-ink-3">{r.daysRemaining}d</span> },
          ]}
        />
      )}
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between py-0.5 ${bold ? 'mt-2 border-t border-[#e2e6df] pt-2 text-base font-extrabold dark:border-white/10' : 'text-ink-2 dark:text-paper/80'}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
