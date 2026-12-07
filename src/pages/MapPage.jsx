import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { applyFilters, DEFAULT_FILTERS } from '../lib/search';
import { uniById, UNIVERSITIES } from '../data/universities';
import MapView from '../components/MapView';
import Filters from '../components/Filters';
import { PropertyRow } from '../components/PropertyCard';
import Icon from '../components/Icon';
import { Chip, Select } from '../components/ui';
import { cn } from '../lib/cn';

export default function MapPage() {
  const { state } = useApp();
  const [params] = useSearchParams();
  const [f, setF] = useState({
    ...DEFAULT_FILTERS,
    uniId: params.get('uni') || DEFAULT_FILTERS.uniId,
    sort: 'distance',
  });
  const [selected, setSelected] = useState(null);
  const [panel, setPanel] = useState(true);

  const set = (patch) => setF((prev) => ({ ...prev, ...patch }));
  const results = useMemo(() => applyFilters(state.properties, f), [state.properties, f]);
  const uni = uniById(f.uniId);

  return (
    <div className="shell py-xl">
      <div className="mb-lg flex flex-wrap items-end justify-between gap-md">
        <div>
          <p className="text-button-sm uppercase text-ink-soft">Map search</p>
          <h1 className="mt-xxs text-display-sm">Everything around {uni.short}</h1>
          <p className="mt-xxs text-body-sm text-ink-soft">
            Rings show true distance from campus. Tap a price to preview the home.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-xs">
          <Select
            value={f.uniId}
            onChange={(v) => { set({ uniId: v }); setSelected(null); }}
            options={UNIVERSITIES.map((u) => ({ value: u.id, label: `${u.short} — ${u.city}` }))}
            className="min-w-[200px]"
          />
          <button onClick={() => setPanel((v) => !v)} className="btn-secondary btn-sm">
            <Icon name="sliders" size={15} />
            {panel ? 'Hide' : 'Show'} filters
          </button>
        </div>
      </div>

      {/* quick filters directly on the map */}
      <div className="mb-md flex flex-wrap gap-xs">
        {[
          { k: 'verifiedOnly', label: 'Verified', icon: 'shield' },
          { k: 'electricity', label: 'Light', icon: 'bolt' },
          { k: 'water', label: 'Water', icon: 'drop' },
        ].map((q) => (
          <Chip key={q.k} on={f[q.k]} icon={q.icon} onClick={() => set({ [q.k]: !f[q.k] })}>
            {q.label}
          </Chip>
        ))}
        <span className="mx-xs hidden h-[36px] w-px bg-hairline-strong sm:block" />
        {[2, 5, 10].map((d) => (
          <Chip key={d} on={f.maxDistance === d} onClick={() => set({ maxDistance: d })}>
            Within {d} km
          </Chip>
        ))}
      </div>

      <div className={cn('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-lg', panel ? 'lg:grid-cols-[260px_minmax(0,1fr)_300px]' : 'lg:grid-cols-[minmax(0,1fr)_300px]')}>
        {panel && (
          <aside className="hidden lg:block">
            <div className="sticky top-[84px] max-h-[calc(100vh-108px)] overflow-y-auto rounded-lg bg-paper p-lg shadow-card no-scrollbar">
              <Filters f={f} set={set} onReset={() => setF({ ...DEFAULT_FILTERS, uniId: f.uniId })} resultCount={results.length} />
            </div>
          </aside>
        )}

        <MapView
          properties={results}
          uni={uni}
          selectedId={selected}
          onSelect={setSelected}
          maxDistance={f.maxDistance}
          className="h-[520px] lg:h-[calc(100vh-220px)]"
        />

        <div className="lg:max-h-[calc(100vh-220px)] lg:overflow-y-auto lg:pr-xxs no-scrollbar">
          <p className="mb-sm text-button-sm uppercase text-ink-soft">
            {results.length} homes · closest first
          </p>
          <div className="space-y-sm">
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
                onMouseEnter={() => setSelected(p.id)}
                aria-pressed={selected === p.id}
                className={cn(
                  'block w-full cursor-pointer rounded-md text-left ring-offset-2 transition-shadow duration-fast',
                  selected === p.id && 'ring-2 ring-ink'
                )}
              >
                <PropertyRow p={p} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
