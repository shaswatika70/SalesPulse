// localStorage-backed persistence for mock data

const PREFIX = 'salespulse:';

export function loadCollection(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveCollection(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function removeItem(key) {
  localStorage.removeItem(PREFIX + key);
}

export function nextId(prefix, items) {
  const numbers = items
    .map((item) => String(item.id || '').match(/^(?:[A-Z]+-)(\d+)$/))
    .map((match) => (match ? parseInt(match[1], 10) : 0));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return prefix + '-' + String(next).padStart(3, '0');
}
