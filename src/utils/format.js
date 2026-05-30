const SYMBOLS = { NGN: '₦', GHS: 'GH₵', KES: 'KES ', ZAR: 'R', RWF: 'RF ', USD: '$', GBP: '£', EUR: '€' };
const DECIMALS = { NGN: 0, KES: 0, RWF: 0, GHS: 2, ZAR: 2, USD: 2, GBP: 2, EUR: 2 };

export function formatCurrency(amount, currency = 'NGN') {
  const n = Number(amount) || 0;
  const d = DECIMALS[currency] ?? 2;
  return `${SYMBOLS[currency] || currency + ' '}${n.toLocaleString('en-US', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })}`;
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatNumber(n) {
  return (Number(n) || 0).toLocaleString('en-US');
}
