import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { decorate } from '../lib/search';
import { naira } from '../lib/format';
import { commuteLabel, formatKm } from '../lib/geo';
import Icon from '../components/Icon';
import { Empty, Badge, Stars } from '../components/ui';
import { cn } from '../lib/cn';

const ROWS = [
  { key: 'price', label: 'Annual rent', kind: 'money', better: 'low' },
  { key: 'total', label: 'Total move-in cost', kind: 'money', better: 'low', get: (p) => p.cost.total },
  { key: 'monthly', label: 'Monthly equivalent', kind: 'money', better: 'low', get: (p) => Math.round(p.cost.total / 12) },
  { key: 'km', label: 'Distance from campus', kind: 'km', better: 'low' },
  { key: 'commute', label: 'Commute', kind: 'text', get: (p) => commuteLabel(p.km) },
  { key: 'typeLabel', label: 'Room type', kind: 'text' },
  { key: 'bedrooms', label: 'Bedrooms', kind: 'number', better: 'high' },
  { key: 'furnished', label: 'Furnished', kind: 'bool' },
  { key: 'electricity', label: 'Electricity', kind: 'bool' },
  { key: 'water', label: 'Water', kind: 'bool' },
  { key: 'security', label: 'Security', kind: 'text' },
  { key: 'verified', label: 'Verified', kind: 'bool' },
  { key: 'rating', label: 'Student rating', kind: 'rating', better: 'high' },
  { key: 'available', label: 'Available now', kind: 'bool' },
  { key: 'amenityCount', label: 'Amenities', kind: 'number', better: 'high', get: (p) => p.amenities.length },
];

export default function Compare() {
  const { state } = useApp();
  const a = useActions();

  const items = useMemo(
    () =>
      state.compare
        .map((id) => state.properties.find((p) => p.id === id))
        .filter(Boolean)
        .map(decorate),
    [state.compare, state.properties]
  );

  const best = useMemo(() => {
    const out = {};
    for (const r of ROWS) {
      if (!r.better) continue;
      const vals = items.map((p) => (r.get ? r.get(p) : p[r.key]) ?? 0);
      if (!vals.length) continue;
      const target = r.better === 'low' ? Math.min(...vals) : Math.max(...vals);
      out[r.key] = target;
    }
    return out;
  }, [items]);

  // headline recommendation
  const winner = useMemo(() => {
    if (items.length < 2) return null;
    const scored = items.map((p) => {
      let s = 0;
      s -= p.cost.total / 100000;
      s -= p.km * 1.6;
      if (p.electricity) s += 3;
      if (p.water) s += 3;
      if (p.verified) s += 2.5;
      if (p.rating) s += p.rating;
      if (p.securityLevel === 'high') s += 2;
      return { p, s };
    });
    scored.sort((x, y) => y.s - x.s);
    return scored[0].p;
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="shell py-section">
        <Empty
          icon="scale"
          title="Nothing to compare yet"
          body="Add 2 to 4 properties from search or a listing page, then see rent, total cost, distance and utilities side by side."
          action={<Link to="/search" className="btn-secondary">Find properties</Link>}
        />
      </div>
    );
  }

  const cell = (p, r) => {
    const v = r.get ? r.get(p) : p[r.key];
    const isBest = r.better && best[r.key] !== undefined && v === best[r.key] && items.length > 1;
    let content;
    switch (r.kind) {
      case 'money':
        content = <span className="font-display text-[1.1rem]">{naira(v)}</span>;
        break;
      case 'km':
        content = formatKm(v);
        break;
      case 'bool':
        content = v ? (
          <span className="inline-flex items-center gap-xxs text-accent-forest">
            <Icon name="check" size={16} strokeWidth={3} /> Yes
          </span>
        ) : (
          <span className="inline-flex items-center gap-xxs text-ink-soft">
            <Icon name="x" size={15} strokeWidth={2.4} /> No
          </span>
        );
        break;
      case 'rating':
        content = v ? (
          <span className="inline-flex items-center gap-xxs">
            <Stars value={v} size={12} /> {v}
          </span>
        ) : (
          <span className="text-ink-soft">No reviews</span>
        );
        break;
      default:
        content = v ?? '—';
    }
    return (
      <td key={p.id} className={cn('px-md py-sm align-middle text-body-sm', isBest && 'bg-cloud font-medium')}>
        <span className="flex items-center gap-xxs">
          {content}
          {isBest && <Icon name="star" size={12} fill strokeWidth={0} className="text-ink" title="Best of the set" />}
        </span>
      </td>
    );
  };

  return (
    <div className="shell py-xl">
      <div className="mb-lg flex flex-wrap items-end justify-between gap-md">
        <div>
          <p className="text-button-sm uppercase text-ink-soft">Side by side</p>
          <h1 className="mt-xxs text-display-sm">Compare {items.length} properties</h1>
          <p className="mt-xs max-w-prose text-body-md text-ink-soft">
            The yellow cells mark the better value in each row. Total cost matters more than rent.
          </p>
        </div>
        <button onClick={a.clearCompare} className="btn-secondary btn-sm">
          <Icon name="trash" size={15} />
          Clear all
        </button>
      </div>

      {winner && (
        <div className="mb-lg flex flex-wrap items-center gap-md rounded-lg bg-primary p-lg shadow-card">
          <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-pill bg-ink text-primary">
            <Icon name="spark" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-button-sm uppercase">Our pick from this set</p>
            <p className="mt-xxs font-display text-[1.5rem] leading-none">{winner.title}</p>
            <p className="mt-xs text-body-sm">
              Best balance of total cost ({naira(winner.cost.total)}), distance ({formatKm(winner.km)}) and
              what actually works — light, water and security.
            </p>
          </div>
          <Link to={`/property/${winner.id}`} className="btn-secondary shrink-0">
            View listing
          </Link>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg bg-paper shadow-card">
        <table className="w-full min-w-[680px] border-collapse">
          <thead>
            <tr className="border-b border-hairline">
              <th className="sticky left-0 z-10 w-[180px] bg-paper px-md py-md text-left text-button-sm uppercase text-ink-soft">
                Feature
              </th>
              {items.map((p) => (
                <th key={p.id} className="min-w-[190px] px-md py-md text-left align-top">
                  <div className="relative">
                    <Link to={`/property/${p.id}`} className="block">
                      <img src={p.images[0]} alt="" className="h-[92px] w-full rounded-sm object-cover" />
                    </Link>
                    <button
                      onClick={() => a.toggleCompare(p.id)}
                      aria-label={`Remove ${p.title}`}
                      className="absolute right-xxs top-xxs flex h-[26px] w-[26px] items-center justify-center rounded-pill bg-paper text-ink shadow-card transition-colors duration-fast hover:bg-hairline"
                    >
                      <Icon name="x" size={13} />
                    </button>
                  </div>
                  <Link to={`/property/${p.id}`} className="mt-xs block text-body-md font-semibold leading-tight transition-colors duration-fast hover:text-accent-lavender">
                    {p.title}
                  </Link>
                  <p className="mt-xxs text-caption-md font-normal text-ink-soft">{p.area} · {p.uni.short}</p>
                  {p.verified && <Badge tone="forest" icon="check" className="mt-xs">Verified</Badge>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.key} className={cn('border-b border-hairline', i % 2 === 1 && 'bg-canvas/60')}>
                <th className="sticky left-0 z-10 bg-inherit px-md py-sm text-left text-body-sm font-medium text-ink-soft">
                  {r.label}
                </th>
                {items.map((p) => cell(p, r))}
              </tr>
            ))}
            <tr>
              <th className="sticky left-0 z-10 bg-paper px-md py-md" />
              {items.map((p) => (
                <td key={p.id} className="px-md py-md">
                  <Link to={`/property/${p.id}`} className="btn-secondary btn-sm w-full">
                    View
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {items.length < 4 && (
        <p className="mt-md text-body-sm text-ink-soft">
          You can add {4 - items.length} more.{' '}
          <Link to="/search" className="underline underline-offset-2">Back to search</Link>
        </p>
      )}
    </div>
  );
}
