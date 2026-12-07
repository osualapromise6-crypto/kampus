import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { decorate } from '../lib/search';
import PropertyCard from '../components/PropertyCard';
import Icon from '../components/Icon';
import { Empty } from '../components/ui';
import { naira, timeAgo } from '../lib/format';

export default function Favorites() {
  const { state } = useApp();
  const a = useActions();

  const items = useMemo(
    () =>
      state.favorites
        .map((id) => state.properties.find((p) => p.id === id))
        .filter(Boolean)
        .map(decorate),
    [state.favorites, state.properties]
  );

  const recent = useMemo(
    () =>
      state.recentlyViewed
        .map((id) => state.properties.find((p) => p.id === id))
        .filter(Boolean)
        .map(decorate)
        .slice(0, 4),
    [state.recentlyViewed, state.properties]
  );

  const stats = useMemo(() => {
    if (!items.length) return null;
    return {
      cheapest: Math.min(...items.map((p) => p.cost.total)),
      closest: Math.min(...items.map((p) => p.km)),
      avg: Math.round(items.reduce((s, p) => s + p.price, 0) / items.length),
    };
  }, [items]);

  return (
    <div className="shell py-xl">
      <div className="mb-lg flex flex-wrap items-end justify-between gap-md">
        <div>
          <p className="text-button-sm uppercase text-ink-soft">Your shortlist</p>
          <h1 className="mt-xxs text-display-sm">Saved properties</h1>
          <p className="mt-xs text-body-md text-ink-soft">
            {items.length ? `${items.length} saved. Add them to compare when you are ready to decide.` : 'Nothing saved yet.'}
          </p>
        </div>
        {items.length >= 2 && (
          <button
            onClick={() => items.slice(0, 4).forEach((p) => { if (!state.compare.includes(p.id)) a.toggleCompare(p.id); })}
            className="btn-secondary"
          >
            <Icon name="scale" size={16} />
            Compare first {Math.min(4, items.length)}
          </button>
        )}
      </div>

      {stats && (
        <div className="mb-xl grid gap-md sm:grid-cols-3">
          {[
            { label: 'Cheapest all-in', value: naira(stats.cheapest) },
            { label: 'Closest to campus', value: `${stats.closest.toFixed(1)} km` },
            { label: 'Average rent', value: naira(stats.avg) },
          ].map((s) => (
            <div key={s.label} className="rounded-md bg-cloud p-md">
              <p className="text-caption-md uppercase text-ink-soft">{s.label}</p>
              <p className="mt-xxs font-display text-[1.35rem] leading-none">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <Empty
          icon="heart"
          title="No saved properties yet"
          body="Tap the heart on any listing to keep it here. Saved homes also tell us what to alert you about when prices change."
          action={<Link to="/search" className="btn-secondary">Start searching</Link>}
        />
      ) : (
        <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <PropertyCard key={p.id} p={p} reason={false} />
          ))}
        </div>
      )}

      {/* saved searches */}
      <section className="mt-section">
        <h2 className="text-display-sm">Saved searches</h2>
        <p className="mt-xs text-body-md text-ink-soft">
          We notify you when a new listing matches one of these.
        </p>
        {state.savedSearches.length === 0 ? (
          <p className="mt-md rounded-md bg-paper p-lg text-body-md text-ink-soft shadow-card">
            No saved searches. Run a search and tap “Save this search”.
          </p>
        ) : (
          <ul className="mt-md space-y-sm">
            {state.savedSearches.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-sm rounded-md bg-paper p-md shadow-card">
                <div className="flex min-w-0 items-center gap-sm">
                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-pill bg-accent-lavender-soft">
                    <Icon name="bell" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-body-md font-medium">{s.label}</p>
                    <p className="text-caption-md text-ink-soft">Saved {timeAgo(s.at)}</p>
                  </div>
                </div>
                <div className="flex gap-xs">
                  <Link to={`/search?uni=${s.filters.uniId}`} className="btn-secondary btn-sm">Run</Link>
                  <button onClick={() => a.removeSavedSearch(s.id)} aria-label="Delete saved search" className="btn-secondary btn-sm">
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {recent.length > 0 && (
        <section className="mt-section">
          <h2 className="mb-lg text-display-sm">Recently viewed</h2>
          <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((p) => (
              <PropertyCard key={p.id} p={p} reason={false} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
