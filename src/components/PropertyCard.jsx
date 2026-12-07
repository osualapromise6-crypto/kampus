import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import Icon from './Icon';
import { Badge, Stars } from './ui';
import { cn } from '../lib/cn';
import { naira } from '../lib/format';
import { commuteLabel } from '../lib/geo';
import { matchReasons } from '../lib/search';

export default function PropertyCard({ p, filters, compact = false, reason = true }) {
  const { state } = useApp();
  const a = useActions();
  const saved = state.favorites.includes(p.id);
  const comparing = state.compare.includes(p.id);
  const reasons = reason && filters ? matchReasons(p, filters) : [];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md bg-paper shadow-card transition-[transform,box-shadow] duration-base hover:-translate-y-[4px] hover:shadow-soft-lift">
      <Link to={`/property/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-hairline">
        <img
          src={p.images[0]}
          alt={p.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-slow group-hover:scale-[1.04]"
        />
        <div className="absolute left-sm top-sm flex flex-wrap gap-xxs">
          {p.verified && <Badge tone="forest" icon="check">Verified</Badge>}
          {!p.available && <Badge tone="quiet">Taken</Badge>}
          {p.rating >= 4.6 && p.available && <Badge tone="primary">Top rated</Badge>}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-sm pb-sm pt-xl">
          <p className="flex items-center gap-xxs text-body-sm font-medium text-on-ink">
            <Icon name={p.km <= 1.2 ? 'walk' : 'car'} size={14} />
            {commuteLabel(p.km)}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => a.toggleFavorite(p.id)}
        aria-label={saved ? 'Remove from saved' : 'Save property'}
        aria-pressed={saved}
        className={cn(
          'absolute right-sm top-sm flex h-[38px] w-[38px] items-center justify-center rounded-pill shadow-card transition-colors duration-fast',
          saved ? 'bg-ink text-primary' : 'bg-paper text-ink hover:bg-hairline'
        )}
      >
        <Icon name="heart" size={18} fill={saved} strokeWidth={saved ? 0 : 1.8} />
      </button>

      <div className="flex flex-1 flex-col p-md">
        <div className="flex items-start justify-between gap-xs">
          <div className="min-w-0">
            <h3 className="truncate text-body-lg font-semibold leading-snug">
              <Link to={`/property/${p.id}`} className="transition-colors duration-fast hover:text-accent-lavender">
                {p.title}
              </Link>
            </h3>
            <p className="mt-[2px] flex items-center gap-xxs truncate text-body-sm text-ink-soft">
              <Icon name="pin" size={13} />
              {p.area} · {p.uni.short}
            </p>
          </div>
          {p.rating && (
            <span className="flex shrink-0 items-center gap-xxs rounded-pill bg-cloud px-xs py-xxs text-body-sm font-medium">
              <Icon name="star" size={12} fill strokeWidth={0} />
              {p.rating}
            </span>
          )}
        </div>

        <div className="mt-sm flex flex-wrap gap-xxs">
          <span className="badge-quiet">{p.typeLabel}</span>
          {p.bedrooms > 1 && <span className="badge-quiet">{p.bedrooms} beds</span>}
          <span className="badge-quiet">{p.furnished ? 'Furnished' : 'Unfurnished'}</span>
        </div>

        {!compact && (
          <div className="mt-sm flex flex-wrap gap-x-md gap-y-xxs text-body-sm text-ink-soft">
            <span className={cn('flex items-center gap-xxs', p.electricity ? 'text-ink' : 'text-ink-soft line-through')}>
              <Icon name="bolt" size={14} /> Light
            </span>
            <span className={cn('flex items-center gap-xxs', p.water ? 'text-ink' : 'text-ink-soft line-through')}>
              <Icon name="drop" size={14} /> Water
            </span>
            <span className="flex items-center gap-xxs">
              <Icon name="shield" size={14} /> {p.securityLevel === 'high' ? '24/7' : p.securityLevel}
            </span>
          </div>
        )}

        {reasons.length > 0 && (
          <ul className="mt-sm flex flex-wrap gap-xxs">
            {reasons.map((r) => (
              <li key={r} className="rounded-pill bg-accent-lavender-soft px-xs py-[3px] text-caption-md text-ink">
                {r}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-end justify-between gap-xs pt-md">
          <div>
            <p className="font-display text-[1.4rem] leading-none">{naira(p.price)}</p>
            <p className="mt-xxs text-caption-md text-ink-soft">
              per year · {naira(p.cost.total)} all-in
            </p>
          </div>
          <button
            type="button"
            onClick={() => a.toggleCompare(p.id)}
            aria-pressed={comparing}
            title={comparing ? 'Remove from compare' : 'Add to compare'}
            className={cn(
              'flex h-[38px] w-[38px] items-center justify-center rounded-pill border-2 transition-colors duration-fast',
              comparing ? 'border-ink bg-ink text-on-ink' : 'border-hairline-strong text-ink hover:border-ink'
            )}
          >
            <Icon name="scale" size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function PropertyRow({ p }) {
  const { state } = useApp();
  const a = useActions();
  const saved = state.favorites.includes(p.id);
  return (
    <article className="flex gap-md rounded-md bg-paper p-sm shadow-card transition-[transform,box-shadow] duration-base hover:-translate-y-[4px] hover:shadow-soft-lift">
      <Link to={`/property/${p.id}`} className="relative block h-[104px] w-[128px] shrink-0 overflow-hidden rounded-sm bg-hairline">
        <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-xs">
          <h3 className="truncate text-body-md font-semibold">
            <Link to={`/property/${p.id}`}>{p.title}</Link>
          </h3>
          <button
            type="button"
            onClick={() => a.toggleFavorite(p.id)}
            aria-label={saved ? 'Remove from saved' : 'Save'}
            className={cn('shrink-0 rounded-pill p-xxs transition-colors duration-fast', saved ? 'text-ink' : 'text-ink-soft hover:text-ink')}
          >
            <Icon name="heart" size={17} fill={saved} strokeWidth={saved ? 0 : 1.8} />
          </button>
        </div>
        <p className="truncate text-body-sm text-ink-soft">{p.area} · {p.typeLabel}</p>
        <p className="mt-xxs text-body-sm text-ink-soft">{commuteLabel(p.km)}</p>
        <div className="mt-auto flex items-center justify-between gap-xs">
          <span className="text-body-md font-semibold">{naira(p.price)}</span>
          {p.rating && <span className="flex items-center gap-xxs text-body-sm"><Stars value={p.rating} size={11} /></span>}
        </div>
      </div>
    </article>
  );
}
