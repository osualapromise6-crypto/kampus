import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { applyFilters, DEFAULT_FILTERS, parseQuery } from '../lib/search';
import { uniById } from '../data/universities';
import PropertyCard from '../components/PropertyCard';
import Filters from '../components/Filters';
import SmartSearch from '../components/SmartSearch';
import MapView from '../components/MapView';
import Icon from '../components/Icon';
import { Empty, Select } from '../components/ui';
import { cn } from '../lib/cn';

const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'price-asc', label: 'Rent: low to high' },
  { value: 'price-desc', label: 'Rent: high to low' },
  { value: 'total', label: 'Total cost: low to high' },
  { value: 'distance', label: 'Closest to campus' },
  { value: 'rating', label: 'Highest rated' },
];

export default function Search() {
  const { state } = useApp();
  const a = useActions();
  const [params, setParams] = useSearchParams();
  const [f, setF] = useState(() => {
    const nl = params.get('nl');
    if (nl) return parseQuery(nl).filters;
    const uni = params.get('uni');
    return { ...DEFAULT_FILTERS, ...(uni ? { uniId: uni } : {}) };
  });
  const [nlChips, setNlChips] = useState(() => (params.get('nl') ? parseQuery(params.get('nl')).chips : []));
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(null);

  const set = (patch) => setF((prev) => ({ ...prev, ...patch }));

  // keep the URL shareable
  useEffect(() => {
    const next = new URLSearchParams();
    next.set('uni', f.uniId);
    if (f.q) next.set('q', f.q);
    if (f.max !== DEFAULT_FILTERS.max) next.set('max', String(f.max));
    if (f.min) next.set('min', String(f.min));
    if (f.types.length) next.set('type', f.types.join(','));
    setParams(next, { replace: true });
  }, [f, setParams]);

  useEffect(() => {
    document.body.style.overflow = showFilters ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showFilters]);

  const results = useMemo(() => applyFilters(state.properties, f), [state.properties, f]);
  const uni = uniById(f.uniId);

  /**
   * A search that returns nothing is a dead end. Relax one constraint at a
   * time — least painful first — and be explicit about what we changed.
   */
  const nearMiss = useMemo(() => {
    if (results.length > 0) return null;
    const tries = [
      { patch: { q: '' }, note: 'ignored the keyword' },
      { patch: { maxDistance: 10 }, note: 'widened the distance to 10 km' },
      { patch: { types: [] }, note: 'opened it to every room type' },
      { patch: { max: Math.min(2000000, Math.round(f.max * 1.5)) }, note: 'raised your budget ceiling' },
      { patch: { electricity: false, water: false }, note: 'dropped the light-and-water filter' },
      { patch: { bedrooms: 0, furnished: 'any' }, note: 'relaxed bedrooms and furnishing' },
      {
        patch: { q: '', types: [], maxDistance: 10, max: 2000000, min: 0, electricity: false, water: false, bedrooms: 0, furnished: 'any', verifiedOnly: false },
        note: 'showed everything around this campus',
      },
    ];
    for (const t of tries) {
      const res = applyFilters(state.properties, { ...f, ...t.patch });
      if (res.length) return { ...t, results: res };
    }
    return null;
  }, [results.length, state.properties, f]);

  const activeCount =
    (f.types.length ? 1 : 0) +
    (f.bedrooms ? 1 : 0) +
    (f.furnished !== 'any' ? 1 : 0) +
    (f.electricity ? 1 : 0) +
    (f.water ? 1 : 0) +
    (f.verifiedOnly ? 1 : 0) +
    (f.maxDistance !== DEFAULT_FILTERS.maxDistance ? 1 : 0) +
    (f.availableFrom ? 1 : 0);

  const reset = () => { setF({ ...DEFAULT_FILTERS, uniId: f.uniId }); setNlChips([]); };

  const saveThisSearch = () => {
    a.saveSearch({
      id: 's' + Date.now(),
      label: `${uni.short} · ${f.types.length ? f.types.join(', ') : 'any type'} · up to ₦${Math.round(f.max / 1000)}k`,
      filters: f,
      at: new Date().toISOString(),
    });
  };

  return (
    <>
      {/* search bar band */}
      <div className="border-b border-hairline bg-cloud py-lg">
        <div className="shell">
          <SmartSearch
            size="sm"
            onParsed={(filters, q) => { setF(filters); setNlChips(parseQuery(q).chips); }}
          />
        </div>
      </div>

      <div className="shell py-xl">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-xl lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* desktop filter rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-[84px] max-h-[calc(100vh-108px)] overflow-y-auto rounded-lg bg-paper p-lg shadow-card no-scrollbar">
              <Filters f={f} set={set} onReset={reset} resultCount={results.length} />
              <button onClick={saveThisSearch} className="btn-secondary btn-sm mt-lg w-full">
                <Icon name="bell" size={15} />
                Save this search
              </button>
            </div>
          </aside>

          <div className="min-w-0">
            {/* result header */}
            <div className="mb-lg flex flex-wrap items-center justify-between gap-md">
              <div>
                <h1 className="text-display-sm">
                  {results.length} {results.length === 1 ? 'home' : 'homes'} near {uni.short}
                </h1>
                <p className="mt-xxs text-body-sm text-ink-soft">
                  {uni.name} · {uni.city}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-xs">
                <button
                  onClick={() => setShowFilters(true)}
                  className="btn-secondary btn-sm lg:hidden"
                >
                  <Icon name="filter" size={15} />
                  Filters
                  {activeCount > 0 && (
                    <span className="ml-xxs rounded-pill bg-ink px-xs text-caption-md text-on-ink">
                      {activeCount}
                    </span>
                  )}
                </button>
                <div className="flex overflow-hidden rounded-pill border-2 border-ink">
                  {[
                    { v: 'grid', icon: 'grid', label: 'Grid' },
                    { v: 'map', icon: 'map', label: 'Map' },
                  ].map((o) => (
                    <button
                      key={o.v}
                      onClick={() => setView(o.v)}
                      aria-pressed={view === o.v}
                      className={cn(
                        'flex min-h-[36px] cursor-pointer items-center gap-xxs px-sm text-button-md transition-colors duration-fast',
                        view === o.v ? 'bg-ink text-on-ink' : 'bg-transparent text-ink hover:bg-hairline'
                      )}
                    >
                      <Icon name={o.icon} size={15} />
                      <span className="hidden sm:inline">{o.label}</span>
                    </button>
                  ))}
                </div>
                <Select
                  value={f.sort}
                  onChange={(v) => set({ sort: v })}
                  options={SORTS}
                  className="min-w-[170px]"
                  aria-label="Sort results"
                />
              </div>
            </div>

            {nlChips.length > 0 && (
              <div className="mb-lg flex flex-wrap items-center gap-xxs rounded-md bg-accent-lavender-soft px-md py-sm">
                <Icon name="spark" size={15} className="text-accent-lavender" />
                <span className="text-body-sm">We read your search as</span>
                {nlChips.map((c) => (
                  <span key={c} className="rounded-pill bg-paper px-xs py-[3px] text-caption-md">{c}</span>
                ))}
                <button onClick={() => setNlChips([])} className="ml-auto cursor-pointer text-caption-md text-ink-soft underline underline-offset-2">
                  Dismiss
                </button>
              </div>
            )}

            {results.length === 0 ? (
              nearMiss ? (
                <div>
                  <div className="mb-lg flex flex-wrap items-center gap-md rounded-lg bg-cloud p-lg">
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-pill bg-ink text-primary">
                      <Icon name="spark" size={21} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-body-md font-semibold">
                        No exact match, so we {nearMiss.note}.
                      </p>
                      <p className="mt-xxs text-body-sm text-ink-soft">
                        {nearMiss.results.length} {nearMiss.results.length === 1 ? 'home' : 'homes'} found — closest to what you asked for.
                      </p>
                    </div>
                    <button onClick={() => set(nearMiss.patch)} className="btn-secondary btn-sm shrink-0">
                      Use these settings
                    </button>
                  </div>
                  <div className="grid gap-lg sm:grid-cols-2 xl:grid-cols-3">
                    {nearMiss.results.slice(0, 9).map((p) => (
                      <PropertyCard key={p.id} p={p} filters={f} />
                    ))}
                  </div>
                </div>
              ) : (
                <Empty
                  icon="search"
                  title="Nothing matches that yet"
                  body="Try widening your budget, allowing a bit more distance from campus, or removing a filter or two."
                  action={<button onClick={reset} className="btn-secondary">Reset filters</button>}
                />
              )
            ) : view === 'map' ? (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-lg xl:grid-cols-[minmax(0,1fr)_320px]">
                <MapView
                  properties={results}
                  uni={uni}
                  selectedId={selected}
                  onSelect={setSelected}
                  maxDistance={f.maxDistance}
                  className="h-[560px]"
                />
                <div className="max-h-[560px] space-y-sm overflow-y-auto pr-xxs no-scrollbar">
                  {results.map((p) => (
                    <div
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelected(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelected(p.id);
                        }
                      }}
                      aria-pressed={selected === p.id}
                      className={cn(
                        'w-full cursor-pointer rounded-md border-2 p-xxs text-left transition-colors duration-fast',
                        selected === p.id ? 'border-ink' : 'border-transparent'
                      )}
                    >
                      <PropertyCard p={p} filters={f} compact reason={false} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-lg sm:grid-cols-2 xl:grid-cols-3">
                {results.map((p) => (
                  <PropertyCard key={p.id} p={p} filters={f} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* mobile filter sheet */}
      {showFilters && (
        <div className="fixed inset-0 z-overlay lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-xl bg-paper">
            <div className="flex shrink-0 items-center justify-between border-b border-hairline px-md py-sm">
              <span className="font-display text-[1.2rem]">Filters</span>
              <button
                onClick={() => setShowFilters(false)}
                aria-label="Close filters"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-pill transition-colors duration-fast hover:bg-hairline"
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-md">
              <Filters f={f} set={set} onReset={reset} resultCount={results.length} />
            </div>
            <div className="shrink-0 border-t border-hairline p-md">
              <button onClick={() => setShowFilters(false)} className="btn-secondary w-full btn-lg">
                Show {results.length} homes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
