import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { UNIVERSITIES, uniById } from '../data/universities';
import { applyFilters, DEFAULT_FILTERS, matchReasons } from '../lib/search';
import { naira, nairaShort } from '../lib/format';
import { commuteLabel } from '../lib/geo';
import Icon from '../components/Icon';
import { Field, Select, Chip, Empty, Progress, Toggle } from '../components/ui';
import PropertyCard from '../components/PropertyCard';
import { cn } from '../lib/cn';

const TYPES = [
  { id: 'single', label: 'Single room' },
  { id: 'self-contained', label: 'Self-contained' },
  { id: 'shared', label: 'Shared apartment' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'apartment', label: 'Apartment' },
];

export default function Budget() {
  const { state } = useApp();
  const [uniId, setUniId] = useState('oau');
  const [min, setMin] = useState(300000);
  const [max, setMax] = useState(600000);
  const [types, setTypes] = useState(['self-contained']);
  const [maxDistance, setMaxDistance] = useState(2);
  const [furnished, setFurnished] = useState('any');
  const [essentials, setEssentials] = useState(true);

  const filters = useMemo(
    () => ({
      ...DEFAULT_FILTERS,
      uniId,
      min,
      max,
      types,
      maxDistance,
      furnished,
      electricity: essentials,
      water: essentials,
      sort: 'match',
    }),
    [uniId, min, max, types, maxDistance, furnished, essentials]
  );

  const matches = useMemo(() => applyFilters(state.properties, filters), [state.properties, filters]);
  const top = matches.slice(0, 6);
  const uni = uniById(uniId);

  /**
   * Nobody should hit a dead end. If the exact brief returns nothing, relax
   * one constraint at a time — cheapest compromise first — and tell the
   * student exactly what we had to give up.
   */
  const fallback = useMemo(() => {
    if (matches.length > 0) return null;
    const attempts = [
      { patch: { maxDistance: Math.min(10, maxDistance * 2) }, note: `widened the search to ${Math.min(10, maxDistance * 2)} km from campus` },
      { patch: { types: [] }, note: 'opened it up to every room type' },
      { patch: { max: Math.round(max * 1.4) }, note: `raised the ceiling to ${nairaShort(Math.round(max * 1.4))}` },
      { patch: { electricity: false, water: false }, note: 'dropped the light-and-water requirement' },
      { patch: { maxDistance: 10, types: [], max: Math.round(max * 1.6), min: 0 }, note: 'relaxed distance, type and budget together' },
      { patch: { maxDistance: 10, types: [], max: 2000000, min: 0, electricity: false, water: false, furnished: 'any' }, note: 'showed everything around this campus' },
    ];
    for (const at of attempts) {
      const res = applyFilters(state.properties, { ...filters, ...at.patch });
      if (res.length > 0) return { note: at.note, results: res.slice(0, 6), patch: at.patch, count: res.length };
    }
    return null;
  }, [matches.length, state.properties, filters, maxDistance, max]);

  const applyFallback = () => {
    if (!fallback) return;
    const p = fallback.patch;
    if (p.maxDistance !== undefined) setMaxDistance(p.maxDistance);
    if (p.types !== undefined) setTypes(p.types);
    if (p.max !== undefined) setMax(p.max);
    if (p.min !== undefined) setMin(p.min);
    if (p.electricity === false || p.water === false) setEssentials(false);
    if (p.furnished !== undefined) setFurnished(p.furnished);
  };

  // budget reality check
  const reality = useMemo(() => {
    const all = state.properties
      .filter((p) => p.uniId === uniId && p.status === 'active')
      .map((p) => p.price)
      .sort((a, b) => a - b);
    if (!all.length) return null;
    const median = all[Math.floor(all.length / 2)];
    const affordable = all.filter((v) => v <= max).length;
    return { median, affordable, total: all.length, pct: Math.round((affordable / all.length) * 100) };
  }, [state.properties, uniId, max]);

  const withinBudgetAllIn = matches.filter((p) => p.cost.total <= max).length;

  const toggleType = (id) =>
    setTypes((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  return (
    <>
      <section className="border-b border-hairline bg-cloud py-xxl">
        <div className="shell">
          <p className="text-button-sm uppercase text-ink-soft">Budget & matching</p>
          <h1 className="mt-xs max-w-[20ch] font-display text-display-lg">
            Tell us your budget. We do the maths.
          </h1>
          <p className="mt-md max-w-prose text-body-md text-ink-soft">
            Set what you can actually afford — including agency and caution fees — and we will only
            show homes that fit, ranked by how well they match.
          </p>
        </div>
      </section>

      <div className="shell py-xl">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-xl lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* ---- inputs ---- */}
          <aside>
            <div className="sticky top-[84px] space-y-lg rounded-lg bg-paper p-lg shadow-card">
              <h2 className="flex items-center gap-xs text-body-lg font-semibold">
                <Icon name="spark" size={18} className="text-accent-lavender" />
                Smart matching
              </h2>

              <Field label="My school">
                <Select
                  value={uniId}
                  onChange={setUniId}
                  options={UNIVERSITIES.map((u) => ({ value: u.id, label: `${u.short} — ${u.city}` }))}
                />
              </Field>

              <Field label={`My budget · ${nairaShort(min)} – ${nairaShort(max)}`}>
                <div className="space-y-sm">
                  <input
                    type="range"
                    min={100000}
                    max={2000000}
                    step={25000}
                    value={max}
                    onChange={(e) => setMax(Math.max(+e.target.value, min + 25000))}
                    aria-label="Maximum budget"
                    className="w-full"
                  />
                  <div className="grid grid-cols-2 gap-xs">
                    <input
                      type="number"
                      value={min}
                      step={25000}
                      onChange={(e) => setMin(Math.min(+e.target.value || 0, max - 25000))}
                      className="field"
                      aria-label="Minimum budget"
                    />
                    <input
                      type="number"
                      value={max}
                      step={25000}
                      onChange={(e) => setMax(Math.max(+e.target.value || 0, min + 25000))}
                      className="field"
                      aria-label="Maximum budget"
                    />
                  </div>
                </div>
              </Field>

              <Field label="Room type">
                <div className="flex flex-wrap gap-xs">
                  {TYPES.map((t) => (
                    <Chip key={t.id} on={types.includes(t.id)} onClick={() => toggleType(t.id)}>
                      {t.label}
                    </Chip>
                  ))}
                </div>
              </Field>

              <Field label={`Preferred distance · under ${maxDistance} km`}>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(+e.target.value)}
                  className="w-full"
                  aria-label="Maximum distance"
                />
              </Field>

              <Field label="Furnishing">
                <div className="flex flex-wrap gap-xs">
                  {[
                    { v: 'any', l: 'Any' },
                    { v: 'yes', l: 'Furnished' },
                    { v: 'no', l: 'Unfurnished' },
                  ].map((o) => (
                    <Chip key={o.v} on={furnished === o.v} onClick={() => setFurnished(o.v)}>
                      {o.l}
                    </Chip>
                  ))}
                </div>
              </Field>

              <Toggle
                id="b-ess"
                checked={essentials}
                onChange={setEssentials}
                label="Must have light and water"
              />
            </div>
          </aside>

          {/* ---- results ---- */}
          <div className="min-w-0">
            {/* reality check */}
            {reality && (
              <div className="mb-xl rounded-lg bg-accent-lavender-soft p-lg">
                <h2 className="text-display-sm">Your budget at {uni.short}</h2>
                <div className="mt-lg grid gap-lg sm:grid-cols-3">
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Median rent here</p>
                    <p className="mt-xxs font-display text-[1.6rem] leading-none">{naira(reality.median)}</p>
                    <p className="mt-xxs text-caption-md text-ink-soft">
                      {max >= reality.median ? 'Your ceiling clears it' : `You are ${naira(reality.median - max)} short`}
                    </p>
                  </div>
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Listings in reach</p>
                    <p className="mt-xxs font-display text-[1.6rem] leading-none">
                      {reality.affordable}/{reality.total}
                    </p>
                    <div className="mt-xs">
                      <Progress value={reality.pct} tone="lavender" />
                    </div>
                  </div>
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Still within budget all-in</p>
                    <p className="mt-xxs font-display text-[1.6rem] leading-none">{withinBudgetAllIn}</p>
                    <p className="mt-xxs text-caption-md text-ink-soft">
                      after agency, caution and service fees
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-lg flex flex-wrap items-end justify-between gap-md">
              <div>
                <h2 className="text-display-sm">
                  {matches.length} {matches.length === 1 ? 'match' : 'matches'}
                </h2>
                <p className="mt-xxs text-body-sm text-ink-soft">Ranked by how well they fit what you asked for.</p>
              </div>
              <Link to={`/search?uni=${uniId}&min=${min}&max=${max}`} className="btn-secondary btn-sm">
                Open in full search
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>

            {matches.length === 0 ? (
              fallback ? (
                <div>
                  <div className="mb-lg flex flex-wrap items-center gap-md rounded-lg bg-cloud p-lg">
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-pill bg-ink text-primary">
                      <Icon name="spark" size={21} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-body-md font-semibold">
                        Nothing matched exactly, so we {fallback.note}.
                      </p>
                      <p className="mt-xxs text-body-sm text-ink-soft">
                        {fallback.count} {fallback.count === 1 ? 'home' : 'homes'} found this way. These are the closest to your brief.
                      </p>
                    </div>
                    <button onClick={applyFallback} className="btn-secondary btn-sm shrink-0">
                      Use these settings
                    </button>
                  </div>
                  <div className="grid gap-lg sm:grid-cols-2 xl:grid-cols-3">
                    {fallback.results.map((p) => (
                      <PropertyCard key={p.id} p={p} filters={filters} />
                    ))}
                  </div>
                </div>
              ) : (
                <Empty
                  icon="spark"
                  title="Nothing fits those numbers yet"
                  body="There are no listings around this campus at all yet. Try another school."
                  action={<Link to="/search" className="btn-secondary">Browse all listings</Link>}
                />
              )
            ) : (
              <>
                {/* the top match, called out */}
                <article className="mb-lg overflow-hidden rounded-lg bg-paper shadow-soft-lift">
                  <div className="grid sm:grid-cols-[240px_1fr]">
                    <Link to={`/property/${top[0].id}`} className="block aspect-[4/3] overflow-hidden bg-hairline sm:aspect-auto">
                      <img src={top[0].images[0]} alt={top[0].title} className="h-full w-full object-cover" />
                    </Link>
                    <div className="p-lg">
                      <span className="badge">Best match</span>
                      <h3 className="mt-sm text-display-sm">
                        <Link to={`/property/${top[0].id}`}>{top[0].title}</Link>
                      </h3>
                      <p className="mt-xxs text-body-sm text-ink-soft">
                        {top[0].area} · {commuteLabel(top[0].km)}
                      </p>
                      <ul className="mt-md flex flex-wrap gap-xxs">
                        {matchReasons(top[0], filters).map((r) => (
                          <li key={r} className="rounded-pill bg-cloud px-xs py-[3px] text-caption-md">{r}</li>
                        ))}
                      </ul>
                      <div className="mt-lg flex flex-wrap items-end justify-between gap-md">
                        <div>
                          <p className="font-display text-[1.6rem] leading-none">{naira(top[0].price)}</p>
                          <p className="mt-xxs text-caption-md text-ink-soft">
                            {naira(top[0].cost.total)} all-in ·{' '}
                            <span className={cn(top[0].cost.total <= max ? 'text-accent-forest' : 'text-ink')}>
                              {top[0].cost.total <= max ? 'inside your budget' : `${naira(top[0].cost.total - max)} over`}
                            </span>
                          </p>
                        </div>
                        <Link to={`/property/${top[0].id}`} className="btn-secondary">View listing</Link>
                      </div>
                    </div>
                  </div>
                </article>

                <div className="grid gap-lg sm:grid-cols-2 xl:grid-cols-3">
                  {top.slice(1).map((p) => (
                    <PropertyCard key={p.id} p={p} filters={filters} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
