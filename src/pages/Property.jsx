import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { decorate } from '../lib/search';
import { commuteLabel, formatKm, travelMinutes } from '../lib/geo';
import { naira, formatDate } from '../lib/format';
import Icon from '../components/Icon';
import { Badge, Stars, Field, Empty, Progress } from '../components/ui';
import ContactPanel from '../components/ContactPanel';
import MapView from '../components/MapView';
import PropertyCard from '../components/PropertyCard';
import { cn } from '../lib/cn';

const REPORT_REASONS = [
  'Fake listing',
  'Fake photos',
  'Wrong location',
  'Suspicious landlord',
  'Incorrect price',
];

const RATING_KEYS = [
  ['location', 'Location', 'pin'],
  ['security', 'Security', 'shield'],
  ['water', 'Water', 'drop'],
  ['electricity', 'Electricity', 'bolt'],
  ['landlord', 'Landlord', 'user'],
  ['cleanliness', 'Cleanliness', 'home'],
];

export default function Property() {
  const { id } = useParams();
  const nav = useNavigate();
  const { state } = useApp();
  const a = useActions();
  const [shot, setShot] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  const raw = state.properties.find((x) => x.id === id);
  const p = useMemo(() => (raw ? decorate(raw) : null), [raw]);

  useEffect(() => {
    if (p) a.viewed(p.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false);
      if (!lightbox || !p) return;
      if (e.key === 'ArrowRight') setShot((s) => (s + 1) % p.images.length);
      if (e.key === 'ArrowLeft') setShot((s) => (s - 1 + p.images.length) % p.images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, p]);

  const similar = useMemo(() => {
    if (!p) return [];
    return state.properties
      .filter((x) => x.id !== p.id && x.uniId === p.uniId && x.status === 'active')
      .map(decorate)
      .sort((x, y) => Math.abs(x.price - p.price) - Math.abs(y.price - p.price))
      .slice(0, 4);
  }, [state.properties, p]);

  const avgRatings = useMemo(() => {
    if (!p || !p.reviews.length) return null;
    const out = {};
    for (const [k] of RATING_KEYS) {
      out[k] = +(p.reviews.reduce((s, r) => s + r.ratings[k], 0) / p.reviews.length).toFixed(1);
    }
    return out;
  }, [p]);

  if (!p) {
    return (
      <div className="shell py-section">
        <Empty
          icon="search"
          title="This listing is not here"
          body="It may have been removed by the landlord or taken down during a review."
          action={<Link to="/search" className="btn-secondary">Back to search</Link>}
        />
      </div>
    );
  }

  const saved = state.favorites.includes(p.id);
  const comparing = state.compare.includes(p.id);

  const submitReport = (e) => {
    e.preventDefault();
    a.addReport({
      id: 'rep' + Date.now(),
      propertyId: p.id,
      propertyTitle: p.title,
      reason,
      note,
      at: new Date().toISOString(),
      status: 'open',
    });
    setReporting(false);
    setNote('');
  };

  return (
    <>
      {/* breadcrumb */}
      <div className="border-b border-hairline bg-cloud">
        <div className="shell flex items-center gap-xxs py-sm text-body-sm text-ink-soft">
          <Link to="/search" className="transition-colors duration-fast hover:text-ink">Search</Link>
          <Icon name="chevron" size={13} />
          <Link to={`/search?uni=${p.uniId}`} className="transition-colors duration-fast hover:text-ink">{p.uni.short}</Link>
          <Icon name="chevron" size={13} />
          <span className="truncate text-ink">{p.title}</span>
        </div>
      </div>

      {/* gallery */}
      <div className="shell pt-lg">
        <div className="grid gap-xs overflow-hidden rounded-lg sm:h-[clamp(320px,46vh,460px)] sm:grid-cols-[1.6fr_1fr] sm:grid-rows-2">
          <button
            onClick={() => { setShot(0); setLightbox(true); }}
            className="relative row-span-2 aspect-[4/3] cursor-pointer overflow-hidden bg-hairline sm:aspect-auto sm:h-full"
          >
            <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover transition-transform duration-slow hover:scale-[1.03]" />
            <div className="absolute left-md top-md flex flex-wrap gap-xxs">
              {p.verified && <Badge tone="forest" icon="check">Verified property</Badge>}
              {!p.available && <Badge tone="quiet">Not available</Badge>}
            </div>
          </button>
          {p.images.slice(1, 3).map((src, i) => (
            <button
              key={src + i}
              onClick={() => { setShot(i + 1); setLightbox(true); }}
              className="relative hidden cursor-pointer overflow-hidden bg-hairline sm:block"
            >
              <img src={src} alt="" className="h-full w-full object-cover transition-transform duration-slow hover:scale-[1.03]" />
              {i === 1 && (
                <span className="absolute bottom-md right-md rounded-pill bg-paper px-sm py-xs text-button-sm uppercase shadow-card">
                  <Icon name="camera" size={13} className="mr-xxs inline" />
                  {p.images.length} photos
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="shell py-xl">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-xxl lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* ------------- main column ------------- */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-md">
              <div className="min-w-0">
                <h1 className="text-display-sm">{p.title}</h1>
                <p className="mt-xs flex flex-wrap items-center gap-x-md gap-y-xxs text-body-md text-ink-soft">
                  <span className="flex items-center gap-xxs">
                    <Icon name="pin" size={15} /> {p.area}, {p.uni.city}
                  </span>
                  <span className="flex items-center gap-xxs">
                    <Icon name={p.km <= 1.2 ? 'walk' : 'car'} size={15} /> {commuteLabel(p.km)} to {p.uni.short}
                  </span>
                  {p.rating && (
                    <span className="flex items-center gap-xxs">
                      <Stars value={p.rating} size={13} />
                      {p.rating} ({p.reviews.length})
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-xs">
                <button
                  onClick={() => a.toggleFavorite(p.id)}
                  aria-pressed={saved}
                  className={cn('btn-secondary btn-sm', saved && 'bg-ink text-on-ink')}
                >
                  <Icon name="heart" size={15} fill={saved} strokeWidth={saved ? 0 : 1.8} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={() => a.toggleCompare(p.id)}
                  aria-pressed={comparing}
                  className={cn('btn-secondary btn-sm', comparing && 'bg-ink text-on-ink')}
                >
                  <Icon name="scale" size={15} />
                  {comparing ? 'Comparing' : 'Compare'}
                </button>
              </div>
            </div>

            {/* key facts */}
            <div className="mt-lg grid grid-cols-2 gap-sm sm:grid-cols-4">
              {[
                { icon: 'home', label: 'Type', value: p.typeLabel },
                { icon: 'bed', label: 'Bedrooms', value: p.bedrooms },
                { icon: 'grid', label: 'Furnishing', value: p.furnished ? 'Furnished' : 'Unfurnished' },
                { icon: 'calendar', label: 'Available', value: p.available ? formatDate(p.availableFrom) : 'Taken' },
              ].map((k) => (
                <div key={k.label} className="rounded-md bg-paper p-md shadow-card">
                  <Icon name={k.icon} size={17} className="text-ink-soft" />
                  <p className="mt-xs text-caption-md uppercase text-ink-soft">{k.label}</p>
                  <p className="mt-xxs text-body-md font-semibold">{k.value}</p>
                </div>
              ))}
            </div>

            {/* description */}
            <section className="mt-xxl">
              <h2 className="text-display-sm">About this place</h2>
              <p className="mt-md max-w-prose text-body-md text-ink-soft">{p.description}</p>
            </section>

            {/* utilities — the make-or-break section in Nigeria */}
            <section className="mt-xxl">
              <h2 className="text-display-sm">Light, water & security</h2>
              <div className="mt-md grid gap-sm sm:grid-cols-3">
                {[
                  { icon: 'bolt', label: 'Electricity', ok: p.electricity, note: p.electricityNote },
                  { icon: 'drop', label: 'Water', ok: p.water, note: p.waterNote },
                  { icon: 'shield', label: 'Security', ok: p.securityLevel !== 'low', note: p.security },
                ].map((u) => (
                  <div key={u.label} className="rounded-md bg-paper p-md shadow-card">
                    <div className="flex items-center justify-between">
                      <span className={cn('flex h-[38px] w-[38px] items-center justify-center rounded-pill', u.ok ? 'bg-cloud text-ink' : 'bg-hairline text-ink-soft')}>
                        <Icon name={u.icon} size={18} />
                      </span>
                      <span className={cn('text-button-sm uppercase', u.ok ? 'text-accent-forest' : 'text-ink-soft')}>
                        {u.ok ? 'Available' : 'Limited'}
                      </span>
                    </div>
                    <p className="mt-sm text-body-md font-semibold">{u.label}</p>
                    <p className="mt-xxs text-body-sm text-ink-soft">{u.note}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* amenities */}
            <section className="mt-xxl">
              <h2 className="text-display-sm">What is included</h2>
              <ul className="mt-md grid grid-cols-2 gap-sm sm:grid-cols-3">
                {p.amenities.map((am) => (
                  <li key={am} className="flex items-center gap-xs text-body-md">
                    <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-pill bg-cloud">
                      <Icon name="check" size={12} strokeWidth={3} />
                    </span>
                    {am}
                  </li>
                ))}
              </ul>
            </section>

            {/* cost breakdown */}
            <section className="mt-xxl">
              <h2 className="text-display-sm">What you will actually pay</h2>
              <p className="mt-xs max-w-prose text-body-md text-ink-soft">
                The advertised rent is {naira(p.price)}. Here is the full first-year outlay.
              </p>
              <div className="mt-md overflow-hidden rounded-lg bg-paper shadow-card">
                <table className="w-full">
                  <tbody>
                    {[
                      ['Annual rent', p.cost.rent],
                      ['Agency fee', p.cost.agency],
                      ['Caution / security deposit', p.cost.caution],
                      ['Service charge', p.cost.service],
                      ['Legal / agreement fee', p.cost.legal],
                    ]
                      .filter(([, v]) => v > 0)
                      .map(([k, v]) => (
                        <tr key={k} className="border-b border-hairline">
                          <td className="px-md py-sm text-body-md text-ink-soft">{k}</td>
                          <td className="px-md py-sm text-right text-body-md font-medium">{naira(v)}</td>
                        </tr>
                      ))}
                    <tr className="bg-primary">
                      <td className="px-md py-md text-body-md font-semibold">Total to move in</td>
                      <td className="px-md py-md text-right font-display text-[1.4rem] leading-none">
                        {naira(p.cost.total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-xs text-caption-md text-ink-soft">
                Caution deposit is usually refundable when you move out in good condition.
              </p>
            </section>

            {/* location */}
            <section className="mt-xxl">
              <h2 className="text-display-sm">Where it is</h2>
              <div className="mt-md grid gap-md sm:grid-cols-3">
                {[
                  { label: 'Straight-line', value: formatKm(p.km / 1.28) },
                  { label: 'By road', value: formatKm(p.km) },
                  { label: 'Walk / drive', value: `${travelMinutes(p.km, 'walk')} / ${travelMinutes(p.km, 'drive')} min` },
                ].map((s) => (
                  <div key={s.label} className="rounded-md bg-cloud p-md">
                    <p className="text-caption-md uppercase text-ink-soft">{s.label}</p>
                    <p className="mt-xxs font-display text-[1.3rem] leading-none">{s.value}</p>
                  </div>
                ))}
              </div>
              <MapView
                properties={[p]}
                uni={p.uni}
                selectedId={null}
                onSelect={() => {}}
                maxDistance={Math.max(2, Math.ceil(p.km))}
                className="mt-md h-[380px]"
              />
            </section>

            {/* reviews */}
            <section className="mt-xxl">
              <div className="flex flex-wrap items-end justify-between gap-md">
                <h2 className="text-display-sm">
                  Reviews {p.reviews.length > 0 && <span className="text-ink-soft">({p.reviews.length})</span>}
                </h2>
                {p.rating && (
                  <div className="flex items-center gap-xs">
                    <span className="font-display text-[2rem] leading-none">{p.rating}</span>
                    <div>
                      <Stars value={p.rating} />
                      <p className="mt-xxs text-caption-md text-ink-soft">from verified stays</p>
                    </div>
                  </div>
                )}
              </div>

              {avgRatings && (
                <div className="mt-lg grid gap-md sm:grid-cols-2">
                  {RATING_KEYS.map(([k, label, icon]) => (
                    <div key={k}>
                      <div className="mb-xxs flex items-center justify-between text-body-sm">
                        <span className="flex items-center gap-xxs">
                          <Icon name={icon} size={14} className="text-ink-soft" /> {label}
                        </span>
                        <span className="font-medium">{avgRatings[k]}</span>
                      </div>
                      <Progress value={avgRatings[k]} max={5} tone={avgRatings[k] >= 4 ? 'forest' : avgRatings[k] >= 3 ? 'ink' : 'lavender'} />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-lg space-y-md">
                {p.reviews.length === 0 && (
                  <p className="rounded-md bg-paper p-lg text-body-md text-ink-soft shadow-card">
                    No reviews yet. Only students who confirm a stay here can leave one.
                  </p>
                )}
                {p.reviews.map((r) => (
                  <article key={r.id} className="rounded-md bg-paper p-md shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-xs">
                      <div className="flex items-center gap-xs">
                        <span className="flex h-[34px] w-[34px] items-center justify-center rounded-pill bg-cloud text-body-sm font-semibold">
                          {r.author[0]}
                        </span>
                        <div>
                          <p className="text-body-md font-medium">{r.author}</p>
                          <p className="text-caption-md text-ink-soft">Stayed {r.stayed}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Stars value={r.overall} size={13} />
                        <p className="mt-xxs text-caption-md text-ink-soft">{formatDate(r.date)}</p>
                      </div>
                    </div>
                    <p className="mt-sm text-body-md text-ink-soft">{r.text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* report */}
            <section id="report" className="mt-xxl rounded-lg border border-hairline-strong bg-paper p-lg">
              {!reporting ? (
                <div className="flex flex-wrap items-center justify-between gap-md">
                  <div>
                    <h3 className="flex items-center gap-xs text-body-lg font-semibold">
                      <Icon name="flag" size={18} />
                      Something wrong with this listing?
                    </h3>
                    <p className="mt-xxs max-w-prose text-body-sm text-ink-soft">
                      Fake photos, wrong location, or a landlord asking for money before inspection.
                      Reports go straight to our review team.
                    </p>
                  </div>
                  <button onClick={() => setReporting(true)} className="btn-secondary btn-sm">
                    Report listing
                  </button>
                </div>
              ) : (
                <form onSubmit={submitReport} className="space-y-md">
                  <h3 className="text-body-lg font-semibold">Report this listing</h3>
                  <Field label="What is the problem?">
                    <div className="flex flex-wrap gap-xs">
                      {REPORT_REASONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setReason(r)}
                          className={cn('chip', reason === r && 'chip-on')}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Tell us more" hint="Anything you saw that did not add up.">
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="field-area resize-none" />
                  </Field>
                  <div className="flex gap-xs">
                    <button type="submit" className="btn-secondary">Submit report</button>
                    <button type="button" onClick={() => setReporting(false)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              )}
            </section>
          </div>

          {/* ------------- sticky sidebar ------------- */}
          <aside>
            <div className="lg:sticky lg:top-[84px] lg:space-y-lg">
              <div className="rounded-lg bg-paper p-lg shadow-soft-lift">
                <p className="text-button-sm uppercase text-ink-soft">Annual rent</p>
                <p className="mt-xxs font-display text-[2.25rem] leading-none">{naira(p.price)}</p>
                <p className="mt-xs text-body-sm text-ink-soft">
                  {naira(p.cost.total)} total to move in · {naira(Math.round(p.cost.total / 12))}/month equivalent
                </p>
                <div className="mt-md flex flex-wrap gap-xxs">
                  {p.verified && <Badge tone="forest" icon="check">Verified</Badge>}
                  <Badge tone="quiet">{p.typeLabel}</Badge>
                  {p.available ? <Badge tone="quiet">Available now</Badge> : <Badge tone="quiet">Taken</Badge>}
                </div>
                <div className="mt-md flex items-center gap-md border-t border-hairline pt-md text-caption-md text-ink-soft">
                  <span className="flex items-center gap-xxs"><Icon name="eye" size={13} /> {p.views} views</span>
                  <span className="flex items-center gap-xxs"><Icon name="heart" size={13} /> {p.saves} saves</span>
                </div>
              </div>

              <div className="mt-lg lg:mt-0">
                <ContactPanel p={p} />
              </div>
            </div>
          </aside>
        </div>

        {/* similar */}
        {similar.length > 0 && (
          <section className="mt-section">
            <h2 className="mb-lg text-display-sm">Similar homes near {p.uni.short}</h2>
            <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((s) => (
                <PropertyCard key={s.id} p={s} reason={false} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* mobile sticky action bar */}
      <div className="sticky bottom-0 z-nav border-t border-hairline bg-paper/95 px-md py-sm backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-sm">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[1.2rem] leading-none">{naira(p.price)}</p>
            <p className="truncate text-caption-md text-ink-soft">{naira(p.cost.total)} all-in</p>
          </div>
          <button onClick={() => a.toggleFavorite(p.id)} aria-label="Save" className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-pill border-2 border-ink">
            <Icon name="heart" size={18} fill={saved} strokeWidth={saved ? 0 : 1.8} />
          </button>
          <a href="#report" onClick={(e) => { e.preventDefault(); document.querySelector('form textarea, .field-area')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="btn-secondary shrink-0">
            Contact agent
          </a>
        </div>
      </div>

      {/* lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-ink/92 p-md" onClick={() => setLightbox(false)}>
          <button
            onClick={(e) => { e.stopPropagation(); setLightbox(false); }}
            aria-label="Close"
            className="absolute right-md top-md flex h-[44px] w-[44px] items-center justify-center rounded-pill bg-paper text-ink"
          >
            <Icon name="x" size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShot((s) => (s - 1 + p.images.length) % p.images.length); }}
            aria-label="Previous"
            className="absolute left-md flex h-[44px] w-[44px] rotate-180 items-center justify-center rounded-pill bg-paper text-ink"
          >
            <Icon name="chevron" size={20} />
          </button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full max-w-[min(94vw,1000px)]">
            <img src={p.images[shot]} alt={`${p.title} photo ${shot + 1}`} className="max-h-[78vh] w-full rounded-lg object-contain" />
            <figcaption className="mt-md text-center text-body-sm text-on-ink/70">
              {shot + 1} of {p.images.length} · {p.title}
            </figcaption>
          </figure>
          <button
            onClick={(e) => { e.stopPropagation(); setShot((s) => (s + 1) % p.images.length); }}
            aria-label="Next"
            className="absolute right-md flex h-[44px] w-[44px] items-center justify-center rounded-pill bg-paper text-ink"
          >
            <Icon name="chevron" size={20} />
          </button>
        </div>
      )}
    </>
  );
}
