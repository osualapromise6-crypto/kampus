import { Link, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useApp } from '../store/AppStore';
import { UNIVERSITIES } from '../data/universities';
import { decorate, DEFAULT_FILTERS, sortList } from '../lib/search';
import PropertyCard from '../components/PropertyCard';
import SmartSearch from '../components/SmartSearch';
import Curve, { Blob } from '../components/Curve';
import Icon from '../components/Icon';
import { Badge, SectionHead, Stars } from '../components/ui';
import { naira, nairaShort } from '../lib/format';

const STEPS = [
  { icon: 'search', title: 'Tell us what you need', body: 'Your school, your budget, how far you are willing to go. Plain words work — we turn them into filters.' },
  { icon: 'shield', title: 'Only see real places', body: 'Every verified badge means we checked the landlord ID, the address, and that the photos match the property.' },
  { icon: 'scale', title: 'Compare the true cost', body: 'Rent is only part of it. We add agency, caution and service fees so you compare what you will actually pay.' },
  { icon: 'calendar', title: 'Book a viewing', body: 'Pick a date and time, say how many people are coming. The agent confirms in the app — no cold calls.' },
];

export default function Home() {
  const { state } = useApp();
  const nav = useNavigate();

  const featured = useMemo(() => {
    const list = state.properties
      .filter((p) => p.status === 'active' && p.verified && p.available)
      .map(decorate);
    return sortList(list, { ...DEFAULT_FILTERS, sort: 'rating' }).slice(0, 8);
  }, [state.properties]);

  const stats = useMemo(() => {
    const active = state.properties.filter((p) => p.status === 'active');
    const avg = Math.round(active.reduce((s, p) => s + p.price, 0) / active.length);
    return {
      listings: active.length,
      verified: active.filter((p) => p.verified).length,
      avg,
      campuses: UNIVERSITIES.length,
    };
  }, [state.properties]);

  const countFor = (uid) => state.properties.filter((p) => p.uniId === uid && p.status === 'active').length;

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-x-clip bg-canvas pb-xxl pt-xxl sm:pt-section">
        {/* decorative only — kept off the text column on small screens */}
        <Blob
          className="-right-[38%] -top-[14%] h-[380px] w-[380px] opacity-40 sm:-right-[20%] sm:h-[460px] sm:w-[460px] sm:opacity-100 lg:-right-[12%] lg:-top-[18%] lg:h-[520px] lg:w-[520px]"
          color="#FFDD00"
          opacity={0.5}
        />
        <Blob className="-left-[36%] top-[46%] hidden h-[300px] w-[300px] sm:block lg:-left-[16%] lg:top-[38%] lg:h-[360px] lg:w-[360px]" color="#EFEBFF" />
        <div className="shell relative">
          <div className="grid items-center gap-xxl lg:grid-cols-[1.08fr_0.92fr]">
            <div className="min-w-0">
              <Badge tone="ink" className="mb-md">2026/2027 session is open</Badge>
              <h1 className="font-display text-display-xl text-balance">
                Search, compare and book your room.
              </h1>
              <p className="mt-lg max-w-prose text-body-lg text-ink-soft">
                Verified student housing around {stats.campuses} Nigerian campuses — with the real
                distance to your lecture hall and the total cost, not just the advertised rent.
              </p>

              <SmartSearch className="mt-xl" />

              <dl className="mt-xxl grid max-w-[520px] grid-cols-2 gap-md sm:grid-cols-3">
                {[
                  { k: 'Verified homes', v: stats.verified },
                  { k: 'Live listings', v: stats.listings },
                  { k: 'Average rent', v: nairaShort(stats.avg) },
                ].map((s) => (
                  <div key={s.k} className="min-w-0">
                    <dt className="text-button-sm uppercase text-ink-soft">{s.k}</dt>
                    <dd className="mt-xxs font-display text-[1.5rem] leading-none">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* hero collage */}
            <div className="relative hidden lg:block">
              <div className="relative aspect-[4/5] w-full">
                <div className="absolute left-0 top-0 h-[62%] w-[72%] overflow-hidden rounded-xl shadow-soft-lift">
                  <img src="/img/p1.jpg" alt="Student apartment block" className="h-full w-full object-cover" />
                </div>
                <div className="absolute bottom-0 right-0 h-[54%] w-[62%] overflow-hidden rounded-xl border-[6px] border-canvas shadow-soft-lift">
                  <img src="/img/p2.jpg" alt="Furnished student room" className="h-full w-full object-cover" />
                </div>
                <div className="absolute bottom-[46%] right-[2%] w-[210px] rounded-md bg-paper p-sm shadow-soft-lift">
                  <div className="flex items-center gap-xs">
                    <span className="flex h-[34px] w-[34px] items-center justify-center rounded-pill bg-accent-forest text-on-ink">
                      <Icon name="check" size={17} strokeWidth={2.6} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold leading-tight">Verified property</p>
                      <p className="text-caption-md text-ink-soft">ID, address & photos checked</p>
                    </div>
                  </div>
                </div>
                <div className="absolute left-[4%] top-[58%] w-[190px] rounded-md bg-primary p-sm shadow-soft-lift">
                  <p className="text-caption-md uppercase">Distance to campus</p>
                  <p className="mt-xxs font-display text-[1.25rem] leading-none">1.4 km</p>
                  <p className="mt-xxs text-caption-md">~6 min drive · 17 min walk</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Curve from="cloud" height={100} />

      {/* ---------------- CAMPUSES ---------------- */}
      <section className="bg-cloud pb-section pt-xl">
        <div className="shell">
          <SectionHead
            eyebrow="Start with your school"
            title="Find your perfect college home"
            sub="Pick a campus and we anchor every distance, price and commute time to it."
            action={
              <Link to="/search" className="btn-secondary">
                Browse all listings
                <Icon name="arrowRight" size={16} />
              </Link>
            }
          />
          <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-4">
            {UNIVERSITIES.map((u) => (
              <button
                key={u.id}
                onClick={() => nav(`/search?uni=${u.id}`)}
                className="card-interactive text-left"
              >
                <div className="flex items-start justify-between gap-xs">
                  <span className="flex h-[42px] w-[42px] items-center justify-center rounded-pill bg-cloud text-ink">
                    <Icon name="building" size={20} />
                  </span>
                  <span className="badge-quiet">{countFor(u.id)} homes</span>
                </div>
                <h3 className="mt-md text-body-lg font-semibold leading-tight">{u.short}</h3>
                <p className="mt-xxs text-body-sm text-ink-soft">{u.name}</p>
                <p className="mt-sm flex items-center gap-xxs text-body-sm text-ink-soft">
                  <Icon name="pin" size={13} /> {u.city}, {u.state}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FEATURED ---------------- */}
      <section className="bg-canvas py-section">
        <div className="shell">
          <SectionHead
            eyebrow="Highest rated"
            title="Homes students actually recommend"
            sub="Every one of these is verified, available now, and rated by people who lived there."
            action={
              <Link to="/map" className="btn-secondary">
                <Icon name="map" size={16} />
                Open map view
              </Link>
            }
          />
          <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <PropertyCard key={p.id} p={p} reason={false} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- LAVENDER PROMO ---------------- */}
      <section className="bg-accent-lavender-soft py-section">
        <div className="shell">
          <div className="grid items-center gap-xxl lg:grid-cols-[1fr_0.85fr]">
            <div>
              <Badge tone="lavender" className="mb-md">The number that matters</Badge>
              <h2 className="font-display text-display-lg text-balance">
                The cheapest rent is rarely the cheapest room.
              </h2>
              <p className="mt-lg max-w-prose text-body-md text-ink-soft">
                Agency fee, caution deposit, service charge, legal fee. By the time you have paid
                them all, the ₦380k room can cost more than the ₦450k one. Kampus adds it up before
                you commit.
              </p>
              <Link to="/budget" className="btn-secondary mt-xl">
                Open the budget calculator
                <Icon name="arrowRight" size={16} />
              </Link>
            </div>

            <div className="rounded-lg border-2 border-accent-lavender bg-paper p-lg shadow-card">
              <p className="text-button-sm uppercase text-ink-soft">Example breakdown</p>
              <p className="mt-xs font-display text-[1.6rem] leading-none">Peniel Lodge</p>
              <ul className="mt-lg space-y-sm">
                {[
                  ['Annual rent', 450000],
                  ['Agency fee (10%)', 45000],
                  ['Caution deposit', 45000],
                  ['Service charge', 35000],
                  ['Legal fee (5%)', 22500],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between border-b border-hairline pb-xs text-body-sm">
                    <span className="text-ink-soft">{k}</span>
                    <span className="font-medium">{naira(v)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-md flex items-center justify-between">
                <span className="text-body-md font-semibold">You actually pay</span>
                <span className="font-display text-[1.5rem] leading-none">{naira(597500)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section className="bg-canvas py-section">
        <div className="shell">
          <SectionHead
            eyebrow="Booking process"
            title={<span className="text-accent-forest">From search to keys in four steps</span>}
            sub="No agent runaround, no paying to inspect an empty plot."
          />
          <ol className="grid gap-lg md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card">
                <div className="flex items-center justify-between">
                  <span className="flex h-[42px] w-[42px] items-center justify-center rounded-pill bg-accent-forest text-on-ink">
                    <Icon name={s.icon} size={20} />
                  </span>
                  <span className="font-display text-[2rem] leading-none text-hairline-strong">0{i + 1}</span>
                </div>
                <h3 className="mt-md text-body-lg font-semibold leading-snug">{s.title}</h3>
                <p className="mt-xs text-body-sm text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- TESTIMONIAL ---------------- */}
      <section className="bg-canvas pb-section">
        <div className="shell">
          <div className="grid gap-lg lg:grid-cols-[1.1fr_1fr]">
            <div className="rounded-xl bg-primary p-xl shadow-card sm:p-xxl">
              <p className="text-button-sm uppercase">What students say</p>
              <blockquote className="mt-lg font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.15] tracking-tight">
                “I paid an agent ₦20k to see a room that did not exist. On Kampus the listing was
                verified, the distance was right, and I saw the full cost before I left my hostel.”
              </blockquote>
              <div className="mt-xl flex items-center gap-sm">
                <span className="flex h-[44px] w-[44px] items-center justify-center rounded-pill bg-ink text-on-ink">
                  <Icon name="user" size={20} />
                </span>
                <div>
                  <p className="text-body-md font-semibold">Tolu A.</p>
                  <p className="text-body-sm">400 level, OAU Ile-Ife</p>
                </div>
              </div>
            </div>

            <div className="grid gap-lg">
              <div className="card flex items-start gap-md">
                <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-pill bg-cloud">
                  <Icon name="flag" size={19} />
                </span>
                <div>
                  <h3 className="text-body-lg font-semibold">Report anything that smells wrong</h3>
                  <p className="mt-xs text-body-sm text-ink-soft">
                    Fake photos, wrong location, a landlord asking for money before inspection —
                    one tap sends it to our review team.
                  </p>
                  <Link to="/safety#report" className="mt-md inline-flex items-center gap-xxs text-body-sm font-medium underline underline-offset-4">
                    How reporting works <Icon name="arrowRight" size={14} />
                  </Link>
                </div>
              </div>
              <div className="card flex items-start gap-md">
                <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-pill bg-cloud">
                  <Icon name="star" size={19} />
                </span>
                <div>
                  <h3 className="text-body-lg font-semibold">Reviews from people who lived there</h3>
                  <div className="mt-xs flex items-center gap-xs">
                    <Stars value={4.5} />
                    <span className="text-body-sm text-ink-soft">4.5 average across 240 stays</span>
                  </div>
                  <p className="mt-xs text-body-sm text-ink-soft">
                    Rated on security, water, light, cleanliness and how the landlord behaves when
                    something breaks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- LANDLORD CTA ---------------- */}
      <section className="bg-cloud py-section">
        <div className="shell">
          <div className="flex flex-wrap items-center justify-between gap-xl">
            <div className="max-w-prose">
              <p className="text-button-sm uppercase text-ink-soft">Landlords & agents</p>
              <h2 className="mt-xs text-display-sm">Fill your rooms before the session starts</h2>
              <p className="mt-md text-body-md text-ink-soft">
                List free, get verified, and handle enquiries and viewings in one dashboard. You see
                exactly how many students viewed and saved each room.
              </p>
            </div>
            <div className="flex flex-wrap gap-sm">
              <Link to="/landlord/new" className="btn-secondary btn-lg">
                <Icon name="plus" size={18} />
                Add a property
              </Link>
              <Link to="/landlord" className="btn-secondary btn-lg">Go to dashboard</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
