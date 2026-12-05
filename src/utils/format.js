// Formatting helpers shared across the app

export function formatRupees(value) {
  const amount = Number(value) || 0;
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function formatCompactRupees(value) {
  const amount = Number(value) || 0;
  if (amount >= 10000000) {
    return '₹' + (amount / 10000000).toFixed(2) + ' Cr';
  }
  if (amount >= 100000) {
    return '₹' + (amount / 100000).toFixed(2) + ' L';
  }
  return formatRupees(amount);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value + (value.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatPercent(value) {
  return (Number(value) || 0).toFixed(1) + '%';
}
