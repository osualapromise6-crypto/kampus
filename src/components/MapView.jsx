import { useMemo, useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { cn } from '../lib/cn';
import { nairaShort, naira } from '../lib/format';
import { projectToBox, commuteLabel } from '../lib/geo';
import { useApp, useActions } from '../store/AppStore';

/**
 * Self-contained SVG map. No tile server, no API key — coordinates are
 * projected locally, so it works offline and inside the sandboxed preview.
 * Distance rings are true circles: the projection compensates for the
 * container's aspect ratio so 1 km is the same pixel length on both axes.
 */
export default function MapView({ properties, uni, selectedId, onSelect, className, maxDistance = 10 }) {
  const { state } = useApp();
  const a = useActions();
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState(null);
  const wrapRef = useRef(null);
  const [box, setBox] = useState({ w: 800, h: 520 });

  // measure the container so the projection can keep circles circular
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setBox({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const aspect = box.w / box.h;

  const { points, kmToPctX } = useMemo(
    () =>
      projectToBox(
        [...properties.map((p) => ({ ...p, _kind: 'prop' })), { ...uni, id: '__campus', _kind: 'campus' }],
        uni,
        14,
        aspect
      ),
    [properties, uni, aspect]
  );

  const campus = points.find((p) => p._kind === 'campus');
  const props = points.filter((p) => p._kind === 'prop');

  // ring radii in % of width; the ellipse ry compensates for aspect
  const rings = [1, 2, 3, 5, 10].filter((r) => r <= maxDistance * 1.05);
  const selected = properties.find((p) => p.id === selectedId);

  useEffect(() => {
    if (!selectedId) return;
    const el = wrapRef.current?.querySelector(`[data-pin="${selectedId}"]`);
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  return (
    <div className={cn('relative overflow-hidden rounded-lg bg-cloud shadow-card', className)} ref={wrapRef}>
      {/* ground: viewBox is 0..100 on x and 0..(100/aspect) on y so nothing stretches */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <pattern id="mapgrid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M5 0H0V5" fill="none" stroke="#DCD9D2" strokeWidth="0.15" />
          </pattern>
          <radialGradient id="mapglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFDD00" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFDD00" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="#FEF9E7" />
        <rect width="100" height="100" fill="url(#mapgrid)" />

        {/* stylised roads through the campus anchor */}
        {campus && (
          <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
            <path d={`M0 ${campus.py + 7} Q 30 ${campus.py - 5} 100 ${campus.py + 12}`} strokeWidth="2.4" />
            <path d={`M${campus.px - 14} 0 Q ${campus.px + 5} 45 ${campus.px - 7} 100`} strokeWidth="2" />
            <path d={`M0 ${campus.py + 32} Q 50 ${campus.py + 24} 100 ${campus.py + 40}`} strokeWidth="1.4" />
            <path d={`M${campus.px + 28} 0 Q ${campus.px + 36} 50 ${campus.px + 24} 100`} strokeWidth="1.2" />
          </g>
        )}
      </svg>

      {/* rings drawn in their own square-corrected layer */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {campus && (
          <>
            <ellipse
              cx={campus.px}
              cy={campus.py}
              rx={kmToPctX * 1.4}
              ry={kmToPctX * 1.4 * aspect}
              fill="url(#mapglow)"
            />
            {rings.map((r) => (
              <ellipse
                key={r}
                cx={campus.px}
                cy={campus.py}
                rx={r * kmToPctX}
                ry={r * kmToPctX * aspect}
                fill="none"
                stroke="#7C5CFC"
                strokeOpacity="0.45"
                strokeWidth="0.35"
                strokeDasharray="1.6 1.2"
              />
            ))}
          </>
        )}
      </svg>

      {/* ring labels in HTML so text never distorts */}
      {campus &&
        rings.map((r) => (
          <span
            key={`lbl-${r}`}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-pill bg-canvas/80 px-[5px] text-caption-md text-ink-soft"
            style={{
              left: `${campus.px}%`,
              top: `${campus.py - r * kmToPctX * aspect}%`,
            }}
          >
            {r} km
          </span>
        ))}

      {/* pins layer */}
      <div
        className="absolute inset-0"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'center',
          transition: 'transform 240ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {campus && (
          <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${campus.px}%`, top: `${campus.py}%` }}>
            <div className="flex flex-col items-center">
              <span className="flex h-[38px] w-[38px] items-center justify-center rounded-pill bg-ink text-primary shadow-soft-lift">
                <Icon name="building" size={19} />
              </span>
              <span className="mt-xxs whitespace-nowrap rounded-pill bg-ink px-xs py-[2px] text-caption-md uppercase text-on-ink">
                {uni.short}
              </span>
            </div>
          </div>
        )}

        {props.map((p) => {
          const isSel = p.id === selectedId;
          const isHov = p.id === hover;
          return (
            <button
              key={p.id}
              data-pin={p.id}
              type="button"
              onClick={() => onSelect?.(isSel ? null : p.id)}
              onMouseEnter={() => setHover(p.id)}
              onMouseLeave={() => setHover(null)}
              aria-label={`${p.title}, ${naira(p.price)}, ${p.km.toFixed(1)} km from campus`}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-pill px-xs py-[3px] text-caption-md font-semibold transition-[transform,background-color,color] duration-fast',
                isSel || isHov
                  ? 'z-20 scale-110 bg-ink text-on-ink shadow-soft-lift'
                  : 'z-10 bg-paper text-ink shadow-card hover:bg-cloud'
              )}
              style={{ left: `${p.px}%`, top: `${p.py}%` }}
            >
              {p.verified && (
                <span className={cn('mr-[2px]', isSel || isHov ? 'text-primary' : 'text-accent-forest')}>✓</span>
              )}
              {nairaShort(p.price)}
            </button>
          );
        })}
      </div>

      {/* zoom controls */}
      <div className="absolute right-md top-md flex flex-col gap-xxs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
          aria-label="Zoom in"
          className="flex h-[38px] w-[38px] items-center justify-center rounded-pill bg-paper text-ink shadow-card transition-colors duration-fast hover:bg-hairline"
        >
          <Icon name="plus" size={17} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
          aria-label="Zoom out"
          className="flex h-[38px] w-[38px] items-center justify-center rounded-pill bg-paper text-ink shadow-card transition-colors duration-fast hover:bg-hairline"
        >
          <Icon name="minus" size={17} />
        </button>
      </div>

      {/* legend */}
      <div className="absolute left-md top-md rounded-md bg-paper/95 px-sm py-xs shadow-card backdrop-blur-sm">
        <p className="text-caption-md text-ink-soft">
          <span className="font-semibold text-ink">{properties.length}</span>{' '}
          {properties.length === 1 ? 'home' : 'homes'} · rings show km from campus
        </p>
      </div>

      {/* selected preview */}
      {selected && (
        <div className="absolute inset-x-md bottom-md animate-pop-in sm:inset-x-auto sm:left-md sm:w-[320px]">
          <div className="flex gap-sm rounded-md bg-paper p-sm shadow-soft-lift">
            <Link to={`/property/${selected.id}`} className="h-[76px] w-[92px] shrink-0 overflow-hidden rounded-sm bg-hairline">
              <img src={selected.images[0]} alt={selected.title} className="h-full w-full object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-xxs">
                <h4 className="truncate text-body-md font-semibold">{selected.title}</h4>
                <button
                  onClick={() => onSelect?.(null)}
                  aria-label="Close preview"
                  className="shrink-0 rounded-pill p-[2px] text-ink-soft transition-colors duration-fast hover:text-ink"
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
              <p className="truncate text-caption-md text-ink-soft">{selected.area} · {selected.typeLabel}</p>
              <p className="mt-xxs text-caption-md text-ink-soft">{commuteLabel(selected.km)}</p>
              <div className="mt-xs flex items-center justify-between gap-xs">
                <span className="text-body-md font-semibold">{naira(selected.price)}</span>
                <div className="flex items-center gap-xxs">
                  <button
                    onClick={() => a.toggleFavorite(selected.id)}
                    aria-label="Save"
                    className={cn(
                      'rounded-pill p-xxs transition-colors duration-fast',
                      state.favorites.includes(selected.id) ? 'text-ink' : 'text-ink-soft hover:text-ink'
                    )}
                  >
                    <Icon
                      name="heart"
                      size={16}
                      fill={state.favorites.includes(selected.id)}
                      strokeWidth={state.favorites.includes(selected.id) ? 0 : 1.8}
                    />
                  </button>
                  <Link to={`/property/${selected.id}`} className="btn-secondary btn-sm min-h-[32px] px-sm text-caption-md">
                    View
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
