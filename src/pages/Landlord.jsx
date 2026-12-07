import { useMemo, useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { UNIVERSITIES, uniById } from '../data/universities';
import { decorate } from '../lib/search';
import { naira, totalCost, timeAgo, formatDate } from '../lib/format';
import { commuteLabel } from '../lib/geo';
import DashLayout from '../components/DashLayout';
import Icon from '../components/Icon';
import { StatTile, Badge, Field, Select, Toggle, Empty, Chip, Avatar } from '../components/ui';
import { BarChart, LineChart, RankBars } from '../components/Chart';
import { cn } from '../lib/cn';

// The demo landlord owns the listings by this agent
const ME = 'Chinelo Okafor';

const NAV = [
  { to: '/landlord', label: 'Overview', icon: 'grid', end: true },
  { to: '/landlord/properties', label: 'My properties', icon: 'building' },
  { to: '/landlord/new', label: 'Add property', icon: 'plus' },
  { to: '/landlord/enquiries', label: 'Enquiries', icon: 'chat' },
  { to: '/landlord/viewings', label: 'Viewings', icon: 'calendar' },
  { to: '/landlord/analytics', label: 'Analytics', icon: 'chart' },
];

function useMine() {
  const { state } = useApp();
  return useMemo(
    () => state.properties.filter((p) => p.landlord.name === ME).map(decorate),
    [state.properties]
  );
}

const LL_META = {
  '': { title: `Welcome back, ${ME.split(' ')[0]}`, sub: 'Your listings, the students asking about them, and how they are performing.' },
  properties: { title: 'My properties', sub: 'Everything you have listed. Toggle availability the moment a room goes.' },
  new: { title: 'Add a property', sub: 'Four steps. Be honest about fees — it is what gets you enquiries.' },
  enquiries: { title: 'Enquiries', sub: 'Students asking about your rooms. Reply fast; response time is public.' },
  viewings: { title: 'Viewing requests', sub: 'Accept, decline or propose another time.' },
  analytics: { title: 'Analytics', sub: 'How your listings are performing against the rest of the market.' },
};

export default function Landlord() {
  const mine = useMine();
  const { state } = useApp();
  const loc = useLocation();
  const seg = loc.pathname.replace(/^\/landlord\/?/, '').split('/')[0];
  const meta = LL_META[seg] || LL_META[''];

  const nav = NAV.map((n) =>
    n.to === '/landlord/enquiries'
      ? { ...n, count: state.enquiries.filter((e) => mine.some((p) => p.id === e.propertyId)).length }
      : n.to === '/landlord/viewings'
      ? { ...n, count: state.viewings.filter((v) => v.status === 'pending' && mine.some((p) => p.id === v.propertyId)).length }
      : n
  );

  return (
    <DashLayout
      badge={<><Icon name="building" size={13} /> Landlord / agent</>}
      title={meta.title}
      subtitle={meta.sub}
      nav={nav}
      actions={
        <Link to="/landlord/new" className="btn-secondary">
          <Icon name="plus" size={16} />
          Add property
        </Link>
      }
    >
      <Routes>
        <Route index element={<Overview mine={mine} />} />
        <Route path="properties" element={<MyProperties mine={mine} />} />
        <Route path="new" element={<AddProperty />} />
        <Route path="enquiries" element={<LandlordEnquiries mine={mine} />} />
        <Route path="viewings" element={<LandlordViewings mine={mine} />} />
        <Route path="analytics" element={<Analytics mine={mine} />} />
      </Routes>
    </DashLayout>
  );
}

/* ---------------- Overview ---------------- */
function Overview({ mine }) {
  const { state } = useApp();
  const views = mine.reduce((s, p) => s + p.views, 0);
  const saves = mine.reduce((s, p) => s + p.saves, 0);
  const pending = mine.filter((p) => p.status === 'pending').length;
  const myEnq = state.enquiries.filter((e) => mine.some((p) => p.id === e.propertyId));
  const myView = state.viewings.filter((v) => mine.some((p) => p.id === v.propertyId));

  const weekly = [
    { label: 'Mon', value: 42 }, { label: 'Tue', value: 61 }, { label: 'Wed', value: 55 },
    { label: 'Thu', value: 78 }, { label: 'Fri', value: 94 }, { label: 'Sat', value: 120 },
    { label: 'Sun', value: 88 },
  ];

  return (
    <div className="min-w-0 space-y-xl">
      <div className="grid min-w-0 gap-md sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Live listings" value={mine.filter((p) => p.status === 'active').length} icon="building" tone="cloud" />
        <StatTile label="Total views" value={views.toLocaleString()} icon="eye" delta="+18% vs last week" />
        <StatTile label="Saves" value={saves} icon="heart" />
        <StatTile label="Pending review" value={pending} icon="clock" tone="lavender" />
      </div>

      <div className="grid min-w-0 gap-lg lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <div className="mb-md flex items-center justify-between">
            <h2 className="text-body-lg font-semibold">Listing views this week</h2>
            <Badge tone="quiet">7 days</Badge>
          </div>
          <BarChart data={weekly} tone="ink" />
        </section>

        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Needs your attention</h2>
          <ul className="space-y-sm">
            {[
              { icon: 'chat', label: 'Unanswered enquiries', value: myEnq.length, to: '/landlord/enquiries' },
              { icon: 'calendar', label: 'Viewing requests pending', value: myView.filter((v) => v.status === 'pending').length, to: '/landlord/viewings' },
              { icon: 'clock', label: 'Listings awaiting approval', value: pending, to: '/landlord/properties' },
            ].map((r) => (
              <li key={r.label}>
                <Link to={r.to} className="flex items-center gap-sm rounded-md bg-canvas p-sm transition-colors duration-fast hover:bg-hairline">
                  <span className={cn('flex h-[36px] w-[36px] items-center justify-center rounded-pill', r.value > 0 ? 'bg-primary text-ink' : 'bg-hairline text-ink-soft')}>
                    <Icon name={r.icon} size={16} />
                  </span>
                  <span className="flex-1 text-body-sm">{r.label}</span>
                  <span className="font-display text-[1.2rem] leading-none">{r.value}</span>
                  <Icon name="chevron" size={15} className="text-ink-soft" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <div className="mb-md flex items-center justify-between">
          <h2 className="text-body-lg font-semibold">Your top performers</h2>
          <Link to="/landlord/properties" className="text-body-sm underline underline-offset-2">See all</Link>
        </div>
        <div className="grid min-w-0 gap-md sm:grid-cols-2 xl:grid-cols-3">
          {[...mine].sort((a, b) => b.views - a.views).slice(0, 3).map((p) => (
            <div key={p.id} className="card">
              <div className="flex gap-sm">
                <img src={p.images[0]} alt="" className="h-[64px] w-[80px] shrink-0 rounded-sm object-cover" />
                <div className="min-w-0">
                  <Link to={`/property/${p.id}`} className="truncate text-body-md font-semibold">{p.title}</Link>
                  <p className="truncate text-caption-md text-ink-soft">{p.area} · {naira(p.price)}</p>
                  <div className="mt-xxs flex gap-md text-caption-md text-ink-soft">
                    <span className="flex items-center gap-xxs"><Icon name="eye" size={11} /> {p.views}</span>
                    <span className="flex items-center gap-xxs"><Icon name="heart" size={11} /> {p.saves}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- My properties ---------------- */
function MyProperties({ mine }) {
  const a = useActions();
  const [filter, setFilter] = useState('all');

  const list = mine.filter((p) =>
    filter === 'all' ? true : filter === 'available' ? p.available : filter === 'pending' ? p.status === 'pending' : !p.available
  );

  if (mine.length === 0) {
    return <Empty icon="building" title="No listings yet" body="Add your first property and it will appear here once approved." action={<Link to="/landlord/new" className="btn-secondary">Add a property</Link>} />;
  }

  return (
    <div>
      <div className="mb-md flex flex-wrap gap-xs">
        {[
          { v: 'all', l: `All (${mine.length})` },
          { v: 'available', l: 'Available' },
          { v: 'taken', l: 'Taken' },
          { v: 'pending', l: 'Pending review' },
        ].map((o) => (
          <Chip key={o.v} on={filter === o.v} onClick={() => setFilter(o.v)}>{o.l}</Chip>
        ))}
      </div>

      <ul className="space-y-md">
        {list.map((p) => (
          <li key={p.id} className="rounded-lg bg-paper p-md shadow-card">
            <div className="flex flex-wrap items-start gap-md">
              <Link to={`/property/${p.id}`} className="h-[92px] w-[124px] shrink-0 overflow-hidden rounded-sm bg-hairline">
                <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-xs">
                  <div className="min-w-0">
                    <Link to={`/property/${p.id}`} className="text-body-lg font-semibold transition-colors duration-fast hover:text-accent-lavender">
                      {p.title}
                    </Link>
                    <p className="mt-xxs text-body-sm text-ink-soft">
                      {p.area} · {p.typeLabel} · {commuteLabel(p.km)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-xxs">
                    {p.status === 'pending' && <Badge tone="quiet" icon="clock">Pending review</Badge>}
                    {p.verified && <Badge tone="forest" icon="check">Verified</Badge>}
                    {p.reports.length > 0 && <Badge tone="lavender" icon="flag">{p.reports.length} report</Badge>}
                  </div>
                </div>

                <div className="mt-sm flex flex-wrap items-center gap-lg">
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Rent</p>
                    <p className="font-display text-[1.2rem] leading-none">{naira(p.price)}</p>
                  </div>
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Views</p>
                    <p className="font-display text-[1.2rem] leading-none">{p.views}</p>
                  </div>
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Saves</p>
                    <p className="font-display text-[1.2rem] leading-none">{p.saves}</p>
                  </div>
                  <div>
                    <p className="text-caption-md uppercase text-ink-soft">Enquiries</p>
                    <p className="font-display text-[1.2rem] leading-none">{p.enquiries}</p>
                  </div>
                </div>

                <div className="mt-md flex flex-wrap items-center gap-md border-t border-hairline pt-sm">
                  <Toggle
                    id={`av-${p.id}`}
                    checked={p.available}
                    onChange={(v) => a.patchProperty(p.id, { available: v }, v ? 'Marked available' : 'Marked as taken')}
                    label={p.available ? 'Available' : 'Not available'}
                  />
                  <div className="flex flex-wrap gap-xs sm:ml-auto">
                    <Link to={`/property/${p.id}`} className="btn-secondary btn-sm">
                      <Icon name="eye" size={14} /> View
                    </Link>
                    <button onClick={() => a.toast('Edit form would open here')} className="btn-secondary btn-sm">
                      <Icon name="edit" size={14} /> Edit
                    </button>
                    <button onClick={() => a.removeProperty(p.id)} className="btn-secondary btn-sm">
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Add property ---------------- */
const AMENITY_POOL = ['Wi-Fi', 'Prepaid meter', 'Borehole water', 'Tiled floor', 'POP ceiling', 'Wardrobe', 'Kitchen cabinet', 'En-suite bathroom', 'Balcony', 'Parking space', 'Solar backup', 'Generator', 'Water heater', 'Air conditioning', 'Ceiling fan', 'Reading table', 'Burglary proof'];

function AddProperty() {
  const a = useActions();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: '',
    uniId: 'oau',
    area: '',
    type: 'self-contained',
    price: 450000,
    bedrooms: 1,
    furnished: false,
    electricity: true,
    water: true,
    security: '24/7 gateman',
    amenities: ['Prepaid meter', 'Borehole water'],
    description: '',
    availableFrom: '2026-09-15',
    agency: 45000,
    caution: 45000,
    service: 30000,
    legal: 0,
  });

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const cost = totalCost({ price: form.price, costs: { agency: form.agency, caution: form.caution, service: form.service, legal: form.legal } });
  const uni = uniById(form.uniId);

  const submit = (e) => {
    e.preventDefault();
    const id = 'p' + Date.now();
    a.addProperty({
      id,
      title: form.title || 'Untitled listing',
      uniId: form.uniId,
      area: form.area || uni.city,
      lat: uni.lat + (Math.random() - 0.5) * 0.03,
      lng: uni.lng + (Math.random() - 0.5) * 0.03,
      type: form.type,
      typeLabel: { single: 'Single room', 'self-contained': 'Self-contained', shared: 'Shared apartment', hostel: 'Hostel', apartment: 'Apartment' }[form.type],
      price: Number(form.price),
      costs: { agency: Number(form.agency), caution: Number(form.caution), service: Number(form.service), legal: Number(form.legal) },
      bedrooms: Number(form.bedrooms),
      bathrooms: 1,
      furnished: form.furnished,
      electricity: form.electricity,
      electricityNote: form.electricity ? 'Prepaid meter' : 'No stable supply',
      water: form.water,
      waterNote: form.water ? 'Borehole on site' : 'Shared tap nearby',
      security: form.security,
      securityLevel: 'high',
      amenities: form.amenities,
      images: ['/img/p3.jpg', '/img/p5.jpg', '/img/p2.jpg', '/img/p1.jpg'],
      description: form.description || 'A comfortable place close to campus.',
      landlord: { id: 'ld2', name: ME, type: 'Agent', agency: 'Bright Homes Realty', joined: '2022-09-03', rating: 4.8, responseMins: 18, verified: true },
      verified: false,
      status: 'pending',
      available: true,
      availableFrom: form.availableFrom,
      rating: null,
      reviews: [],
      reports: [],
      views: 0,
      saves: 0,
      enquiries: 0,
      listedAt: new Date().toISOString().slice(0, 10),
    });
    nav('/landlord/properties');
  };

  const steps = ['Basics', 'Details', 'Costs', 'Photos'];

  return (
    <form onSubmit={submit} className="max-w-[760px]">
      {/* stepper */}
      <ol className="mb-xl flex flex-wrap gap-xs">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-xs">
            <button
              type="button"
              onClick={() => setStep(i + 1)}
              className={cn(
                'flex min-h-[36px] cursor-pointer items-center gap-xs rounded-pill px-md text-body-sm transition-colors duration-fast',
                step === i + 1 ? 'bg-ink text-on-ink' : step > i + 1 ? 'bg-cloud text-ink' : 'bg-paper text-ink-soft shadow-card'
              )}
            >
              <span className="flex h-[20px] w-[20px] items-center justify-center rounded-pill bg-current/10 text-caption-md">
                {step > i + 1 ? <Icon name="check" size={11} strokeWidth={3} /> : i + 1}
              </span>
              {s}
            </button>
            {i < steps.length - 1 && <Icon name="chevron" size={13} className="text-hairline-strong" />}
          </li>
        ))}
      </ol>

      <div className="space-y-lg rounded-lg bg-paper p-lg shadow-card">
        {step === 1 && (
          <>
            <h2 className="text-body-lg font-semibold">Where and what</h2>
            <Field label="Listing title" hint="Students search this. Be specific — “Peniel Lodge, Damico”.">
              <input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Campus View Lodge" className="field" />
            </Field>
            <div className="grid gap-md sm:grid-cols-2">
              <Field label="Nearest university">
                <Select value={form.uniId} onChange={(v) => set({ uniId: v })} options={UNIVERSITIES.map((u) => ({ value: u.id, label: `${u.short} — ${u.city}` }))} />
              </Field>
              <Field label="Area / neighbourhood">
                <input value={form.area} onChange={(e) => set({ area: e.target.value })} placeholder="Damico" className="field" />
              </Field>
            </div>
            <Field label="Room type">
              <div className="flex flex-wrap gap-xs">
                {[
                  ['single', 'Single room'], ['self-contained', 'Self-contained'], ['shared', 'Shared apartment'], ['hostel', 'Hostel'], ['apartment', 'Apartment'],
                ].map(([v, l]) => (
                  <Chip key={v} on={form.type === v} onClick={() => set({ type: v })}>{l}</Chip>
                ))}
              </div>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-body-lg font-semibold">The details that decide it</h2>
            <div className="grid gap-md sm:grid-cols-2">
              <Field label="Bedrooms">
                <input type="number" min={1} value={form.bedrooms} onChange={(e) => set({ bedrooms: e.target.value })} className="field" />
              </Field>
              <Field label="Available from">
                <input type="date" value={form.availableFrom} onChange={(e) => set({ availableFrom: e.target.value })} className="field" />
              </Field>
            </div>
            <div className="space-y-sm">
              <Toggle id="n-furn" checked={form.furnished} onChange={(v) => set({ furnished: v })} label="Furnished" />
              <Toggle id="n-elec" checked={form.electricity} onChange={(v) => set({ electricity: v })} label="Reliable electricity" />
              <Toggle id="n-water" checked={form.water} onChange={(v) => set({ water: v })} label="Running water on site" />
            </div>
            <Field label="Security arrangement">
              <Select
                value={form.security}
                onChange={(v) => set({ security: v })}
                options={['24/7 gateman', 'Gated compound, locked 11pm', 'Gateman + CCTV at entrance', 'Fenced with burglary proof', 'Estate security patrol'].map((s) => ({ value: s, label: s }))}
              />
            </Field>
            <Field label="Amenities">
              <div className="flex flex-wrap gap-xs">
                {AMENITY_POOL.map((am) => (
                  <Chip
                    key={am}
                    on={form.amenities.includes(am)}
                    onClick={() => set({ amenities: form.amenities.includes(am) ? form.amenities.filter((x) => x !== am) : [...form.amenities, am] })}
                  >
                    {am}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={4} className="field-area resize-none" placeholder="Describe the room, the compound, and what the area is like at night." />
            </Field>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-body-lg font-semibold">Be upfront about cost</h2>
            <p className="text-body-sm text-ink-soft">
              Listings that declare every fee get more enquiries — students trust them.
            </p>
            <div className="grid gap-md sm:grid-cols-2">
              {[
                ['price', 'Annual rent'],
                ['agency', 'Agency fee'],
                ['caution', 'Caution deposit'],
                ['service', 'Service charge'],
                ['legal', 'Legal / agreement fee'],
              ].map(([k, l]) => (
                <Field key={k} label={l}>
                  <input type="number" step={5000} value={form[k]} onChange={(e) => set({ [k]: +e.target.value })} className="field" />
                </Field>
              ))}
            </div>
            <div className="rounded-md bg-primary p-md">
              <div className="flex items-center justify-between">
                <span className="text-body-md font-semibold">Student pays to move in</span>
                <span className="font-display text-[1.5rem] leading-none">{naira(cost.total)}</span>
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-body-lg font-semibold">Photos</h2>
            <p className="text-body-sm text-ink-soft">
              At least four: the room, the bathroom, the kitchen and the compound gate. Real photos
              only — stock images fail verification.
            </p>
            <div className="grid grid-cols-2 gap-md sm:grid-cols-4">
              {['/img/p3.jpg', '/img/p5.jpg', '/img/p2.jpg', '/img/p1.jpg'].map((src, i) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-md bg-hairline">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-xxs top-xxs badge">Cover</span>}
                </div>
              ))}
              <button type="button" onClick={() => a.toast('File picker would open here')} className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-xs rounded-md border-2 border-dashed border-hairline-strong text-ink-soft transition-colors duration-fast hover:border-ink hover:text-ink">
                <Icon name="camera" size={22} />
                <span className="text-caption-md">Add photo</span>
              </button>
            </div>
            <div className="rounded-md bg-accent-lavender-soft p-md">
              <p className="flex items-center gap-xs text-body-md font-medium">
                <Icon name="shield" size={17} /> What happens next
              </p>
              <p className="mt-xs text-body-sm text-ink-soft">
                We review within 24 hours, check your ID and the address, then publish it with a
                verified badge. You will get a notification either way.
              </p>
            </div>
          </>
        )}

        <div className="flex flex-wrap justify-between gap-sm border-t border-hairline pt-lg">
          <button type="button" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="btn-secondary">
            Back
          </button>
          {step < 4 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="btn-secondary">
              Continue <Icon name="arrowRight" size={16} />
            </button>
          ) : (
            <button type="submit" className="btn-secondary btn-lg">
              Submit for review
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/* ---------------- Enquiries ---------------- */
function LandlordEnquiries({ mine }) {
  const { state } = useApp();
  const a = useActions();
  const list = state.enquiries.filter((e) => mine.some((p) => p.id === e.propertyId));

  const demo = [
    { id: 'de1', propertyTitle: mine[0]?.title || 'Campus View Lodge', propertyId: mine[0]?.id, image: mine[0]?.images[0], from: 'Blessing E.', message: 'Good afternoon. Is the self-contained still available? And is the ₦45,000 agency fee negotiable?', at: '2026-09-01T10:20:00Z' },
    { id: 'de2', propertyTitle: mine[1]?.title || 'Peniel Court', propertyId: mine[1]?.id, image: mine[1]?.images[0], from: 'Ifeanyi C.', message: 'How many hours of light do you get daily? I need to run a small fridge.', at: '2026-08-30T18:05:00Z' },
  ].filter((d) => d.propertyId);

  const all = [...list, ...demo];

  if (all.length === 0) {
    return <Empty icon="chat" title="No enquiries yet" body="When a student messages one of your listings, it lands here." />;
  }

  return (
    <ul className="space-y-md">
      {all.map((e) => (
        <li key={e.id} className="rounded-lg bg-paper p-md shadow-card">
          <div className="flex flex-wrap items-start gap-md">
            <img src={e.image} alt="" className="h-[64px] w-[84px] shrink-0 rounded-sm object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-xs">
                <p className="flex items-center gap-xs text-body-md font-semibold">
                  <Avatar name={e.from} size={26} /> {e.from}
                </p>
                <span className="text-caption-md text-ink-soft">{timeAgo(e.at)}</span>
              </div>
              <p className="mt-xxs text-body-sm text-ink-soft">About {e.propertyTitle}</p>
              <p className="mt-sm rounded-md bg-canvas px-md py-sm text-body-md">“{e.message}”</p>
              <div className="mt-sm flex flex-wrap gap-xs">
                <button onClick={() => a.toast('Reply sent')} className="btn-secondary btn-sm">
                  <Icon name="chat" size={14} /> Reply
                </button>
                <button onClick={() => a.toast('Viewing slot offered')} className="btn-secondary btn-sm">
                  <Icon name="calendar" size={14} /> Offer viewing
                </button>
                <Link to={`/property/${e.propertyId}`} className="btn-secondary btn-sm">Open listing</Link>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Viewings ---------------- */
function LandlordViewings({ mine }) {
  const { state } = useApp();
  const a = useActions();
  const list = state.viewings.filter((v) => mine.some((p) => p.id === v.propertyId));

  const demo = [
    { id: 'dv1', propertyTitle: mine[0]?.title || 'Campus View Lodge', propertyId: mine[0]?.id, image: mine[0]?.images[0], from: 'Kemi O.', date: '2026-09-06', time: '11:00', people: 2, status: 'pending', at: '2026-09-01T08:00:00Z' },
  ].filter((d) => d.propertyId);

  const all = [...list, ...demo];

  if (all.length === 0) {
    return <Empty icon="calendar" title="No viewing requests" body="Students who want to inspect a room will book a slot here." />;
  }

  return (
    <ul className="space-y-md">
      {all.map((v) => (
        <li key={v.id} className="rounded-lg bg-paper p-md shadow-card">
          <div className="flex flex-wrap items-start gap-md">
            <img src={v.image} alt="" className="h-[72px] w-[96px] shrink-0 rounded-sm object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-xs">
                <p className="text-body-lg font-semibold">{v.propertyTitle}</p>
                <Badge tone={v.status === 'accepted' ? 'forest' : 'quiet'} icon={v.status === 'accepted' ? 'check' : 'clock'}>
                  {v.status === 'accepted' ? 'Confirmed' : v.status === 'declined' ? 'Declined' : 'Pending'}
                </Badge>
              </div>
              <p className="mt-xxs text-body-sm text-ink-soft">
                {v.from} · {formatDate(v.date)} at {v.time} · {v.people} attending
              </p>
              {v.status === 'pending' && (
                <div className="mt-sm flex flex-wrap gap-xs">
                  <button onClick={() => { a.setViewingStatus(v.id, 'accepted'); a.toast('Viewing confirmed'); }} className="btn-secondary btn-sm">
                    <Icon name="check" size={14} /> Accept
                  </button>
                  <button onClick={() => { a.setViewingStatus(v.id, 'declined'); a.toast('Viewing declined'); }} className="btn-secondary btn-sm">
                    Decline
                  </button>
                  <button onClick={() => a.toast('Reschedule proposed')} className="btn-secondary btn-sm">
                    Suggest another time
                  </button>
                </div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Analytics ---------------- */
function Analytics({ mine }) {
  const months = [
    { label: 'Apr', value: 210 }, { label: 'May', value: 340 }, { label: 'Jun', value: 520 },
    { label: 'Jul', value: 880 }, { label: 'Aug', value: 1460 }, { label: 'Sep', value: 1180 },
  ];
  const byListing = [...mine].sort((a, b) => b.views - a.views).slice(0, 6).map((p) => ({ label: p.title, value: p.views }));
  const enquiryRate = mine.length ? Math.round((mine.reduce((s, p) => s + p.enquiries, 0) / Math.max(1, mine.reduce((s, p) => s + p.views, 0))) * 1000) / 10 : 0;

  return (
    <div className="min-w-0 space-y-xl">
      <div className="grid min-w-0 gap-md sm:grid-cols-3">
        <StatTile label="Views this session" value="4,590" delta="+34% vs last session" icon="eye" tone="cloud" />
        <StatTile label="Enquiry rate" value={`${enquiryRate}%`} delta="views that become messages" icon="chat" />
        <StatTile label="Avg. days to let" value="19" delta="platform average is 26" icon="clock" tone="lavender" />
      </div>

      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="mb-md text-body-lg font-semibold">Views over the letting season</h2>
        <LineChart data={months} tone="lavender" />
        <p className="mt-md text-body-sm text-ink-soft">
          Demand peaks in August, right before the session resumes. Listings added in June get seen
          roughly three times more than ones added in September.
        </p>
      </section>

      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="mb-md text-body-lg font-semibold">Views by listing</h2>
        <RankBars data={byListing} tone="ink" />
      </section>
    </div>
  );
}
