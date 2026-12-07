export const naira = (n) =>
  '₦' + Math.round(n).toLocaleString('en-NG', { maximumFractionDigits: 0 });

export const nairaShort = (n) => {
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}m`;
  if (n >= 1000) return `₦${Math.round(n / 1000)}k`;
  return `₦${n}`;
};

// The headline rent is never the real cost. This is the whole point of the
// budget tool: surface the true first-year outlay.
export function totalCost(p) {
  const c = p.costs || {};
  const agency = c.agency ?? Math.round(p.price * 0.1);
  const caution = c.caution ?? 0;
  const service = c.service ?? 0;
  const legal = c.legal ?? 0;
  const total = p.price + agency + caution + service + legal;
  return { rent: p.price, agency, caution, service, legal, total };
}

export const pluralise = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
