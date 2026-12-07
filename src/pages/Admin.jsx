import { useMemo, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { UNIVERSITIES, uniById } from '../data/universities';
import { decorate } from '../lib/search';
import { naira, formatDate, timeAgo } from '../lib/format';
import DashLayout from '../components/DashLayout';
import Icon from '../components/Icon';
import { StatTile, Badge, Empty, Chip, Avatar, Progress, Toggle, Field, Select } from '../components/ui';
import { BarChart, LineChart, RankBars } from '../components/Chart';
import { cn } from '../lib/cn';

const STUDENTS = [
  { id: 'st1', name: 'Tolu Adeyemi', email: 'tolu.a@student.oauife.edu.ng', school: 'oau', joined: '2026-06-14', status: 'active', enquiries: 7, saves: 12 },
  { id: 'st2', name: 'Blessing Eze', email: 'b.eze@unn.edu.ng', school: 'unn', joined: '2026-07-02', status: 'active', enquiries: 3, saves: 5 },
  { id: 'st3', name: 'Ifeanyi Chukwu', email: 'ifeanyi.c@unilag.edu.ng', school: 'unilag', joined: '2026-05-28', status: 'active', enquiries: 11, saves: 20 },
  { id: 'st4', name: 'Zainab Musa', email: 'z.musa@abu.edu.ng', school: 'abu', joined: '2026-08-09', status: 'suspended', enquiries: 1, saves: 2 },
  { id: 'st5', name: 'David Okon', email: 'd.okon@uniben.edu', school: 'uniben', joined: '2026-07-21', status: 'active', enquiries: 4, saves: 9 },
  { id: 'st6', name: 'Ngozi Umeh', email: 'ngozi.u@ui.edu.ng', school: 'ui', joined: '2026-08-30', status: 'active', enquiries: 2, saves: 6 },
];

const NAV = [
  { to: '/admin', label: 'Overview', icon: 'grid', end: true },
  { to: '/admin/users', label: 'Students', icon: 'users' },
  { to: '/admin/landlords', label: 'Landlords', icon: 'building' },
  { to: '/admin/properties', label: 'Properties', icon: 'home' },
  { to: '/admin/verification', label: 'Verification', icon: 'shield' },
  { to: '/admin/reports', label: 'Reports', icon: 'flag' },
  { to: '/admin/analytics', label: 'Analytics', icon: 'chart' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
];

const PAGE_META = {
  '': { title: 'Platform overview', sub: 'Everything happening across students, landlords and listings.' },
  users: { title: 'Students', sub: 'Every registered student, what they have been doing, and account actions.' },
  landlords: { title: 'Landlords & agents', sub: 'Who is listing on the platform and whether they have been verified.' },
  properties: { title: 'Property management', sub: 'Approve, reject, verify or take down listings.' },
  verification: { title: 'Verification queue', sub: 'Five checks stand between a listing and its badge.' },
  reports: { title: 'Reported listings', sub: 'Student reports waiting on a decision.' },
  analytics: { title: 'Analytics', sub: 'Where demand is, what it costs, and how the market is moving.' },
  settings: { title: 'System settings', sub: 'Rules that govern moderation and how the platform behaves.' },
};

export default function Admin() {
  const { state } = useApp();
  const loc = useLocation();
  const seg = loc.pathname.replace(/^\/admin\/?/, '').split('/')[0];
  const meta = PAGE_META[seg] || PAGE_META[''];
  const pending = state.properties.filter((p) => p.status === 'pending').length;
  const reported = state.properties.filter((p) => p.reports.length > 0).length + state.reports.length;
  const unverified = state.properties.filter((p) => !p.verified && p.status === 'active').length;

  const nav = NAV.map((n) =>
    n.to === '/admin/properties' ? { ...n, count: pending }
    : n.to === '/admin/reports' ? { ...n, count: reported }
    : n.to === '/admin/verification' ? { ...n, count: unverified }
    : n
  );

  return (
    <DashLayout
      badge={<><Icon name="shield" size={13} /> Admin console</>}
      title={meta.title}
      subtitle={meta.sub}
      nav={nav}
    >
      <Routes>
        <Route index element={<Overview />} />
        <Route path="users" element={<Users />} />
        <Route path="landlords" element={<Landlords />} />
        <Route path="properties" element={<Properties />} />
        <Route path="verification" element={<Verification />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Routes>
    </DashLayout>
  );
}

/* ---------------- Overview ---------------- */
function Overview() {
  const { state } = useApp();
  const p = state.properties;
  const active = p.filter((x) => x.status === 'active');

  const tiles = [
    { label: 'Total students', value: '2,847', icon: 'users', delta: '+126 this week', tone: 'cloud' },
    { label: 'Total landlords', value: '318', icon: 'building', delta: '+9 this week' },
    { label: 'Total properties', value: p.length, icon: 'home' },
    { label: 'Active listings', value: active.length, icon: 'check' },
    { label: 'Pending listings', value: p.filter((x) => x.status === 'pending').length, icon: 'clock', tone: 'lavender' },
    { label: 'Verified properties', value: p.filter((x) => x.verified).length, icon: 'shield' },
    { label: 'Reported properties', value: p.filter((x) => x.reports.length).length + state.reports.length, icon: 'flag' },
    { label: 'Total enquiries', value: p.reduce((s, x) => s + x.enquiries, 0) + state.enquiries.length, icon: 'chat' },
  ];

  const signups = [
    { label: 'Apr', value: 180 }, { label: 'May', value: 265 }, { label: 'Jun', value: 410 },
    { label: 'Jul', value: 690 }, { label: 'Aug', value: 1120 }, { label: 'Sep', value: 820 },
  ];

  const activity = [
    { icon: 'flag', text: 'New report on Zion Villa — “Fake photos”', at: '2026-09-02T08:40:00Z', tone: 'primary' },
    { icon: 'building', text: 'Musa Ibrahim submitted 2 new listings for review', at: '2026-09-02T07:15:00Z' },
    { icon: 'check', text: 'Golden Gate Suites passed verification', at: '2026-09-01T16:02:00Z' },
    { icon: 'users', text: '126 students registered in the last 7 days', at: '2026-09-01T09:00:00Z' },
    { icon: 'x', text: 'Listing “Cheap Room Near Gate” rejected — no ownership proof', at: '2026-08-31T14:22:00Z' },
  ];

  return (
    <div className="space-y-xl">
      <div className="grid min-w-0 gap-md sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <StatTile key={t.label} {...t} />
        ))}
      </div>

      <div className="grid min-w-0 gap-lg lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Student registration growth</h2>
          <LineChart data={signups} tone="lavender" />
        </section>

        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Recent activity</h2>
          <ul className="space-y-sm">
            {activity.map((a, i) => (
              <li key={i} className="flex items-start gap-sm">
                <span className={cn('mt-xxs flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-pill', a.tone === 'primary' ? 'bg-primary' : 'bg-cloud')}>
                  <Icon name={a.icon} size={14} />
                </span>
                <div className="min-w-0">
                  <p className="text-body-sm">{a.text}</p>
                  <p className="text-caption-md text-ink-soft">{timeAgo(a.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="mb-md text-body-lg font-semibold">Listings per campus</h2>
        <BarChart
          data={UNIVERSITIES.map((u) => ({
            label: u.short,
            value: state.properties.filter((x) => x.uniId === u.id).length,
          }))}
          tone="ink"
        />
      </section>
    </div>
  );
}

/* ---------------- Users ---------------- */
function Users() {
  const a = useActions();
  const [rows, setRows] = useState(STUDENTS);
  const [q, setQ] = useState('');

  const filtered = rows.filter((s) => `${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase()));

  const toggle = (id) => {
    setRows((r) => r.map((s) => (s.id === id ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' } : s)));
    a.toast('User status updated');
  };

  return (
    <div>
      <div className="mb-md flex flex-wrap items-center justify-between gap-md">
        <h2 className="text-body-lg font-semibold">Students ({rows.length})</h2>
        <div className="relative">
          <Icon name="search" size={15} className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="field w-[240px] pl-[38px]" />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg bg-paper shadow-card">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-hairline">
              {['Student', 'School', 'Joined', 'Activity', 'Status', ''].map((h) => (
                <th key={h} className="px-md py-sm text-left text-button-sm uppercase text-ink-soft">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-hairline last:border-0">
                <td className="px-md py-sm">
                  <div className="flex items-center gap-sm">
                    <Avatar name={s.name} size={34} />
                    <div className="min-w-0">
                      <p className="text-body-sm font-medium">{s.name}</p>
                      <p className="truncate text-caption-md text-ink-soft">{s.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-md py-sm text-body-sm">{uniById(s.school)?.short}</td>
                <td className="px-md py-sm text-body-sm text-ink-soft">{formatDate(s.joined)}</td>
                <td className="px-md py-sm text-body-sm text-ink-soft">{s.enquiries} enquiries · {s.saves} saves</td>
                <td className="px-md py-sm">
                  <Badge tone={s.status === 'active' ? 'forest' : 'quiet'}>{s.status}</Badge>
                </td>
                <td className="px-md py-sm">
                  <div className="flex justify-end gap-xs">
                    <button onClick={() => toggle(s.id)} className="btn-secondary btn-sm">
                      {s.status === 'active' ? 'Suspend' : 'Restore'}
                    </button>
                    <button onClick={() => { setRows((r) => r.filter((x) => x.id !== s.id)); a.toast('User removed'); }} aria-label="Remove" className="btn-secondary btn-sm">
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Landlords ---------------- */
function Landlords() {
  const { state } = useApp();
  const a = useActions();
  const [verified, setVerified] = useState({});

  const landlords = useMemo(() => {
    const map = new Map();
    for (const p of state.properties) {
      const l = p.landlord;
      if (!map.has(l.id)) map.set(l.id, { ...l, listings: 0, views: 0, reports: 0 });
      const e = map.get(l.id);
      e.listings += 1;
      e.views += p.views;
      e.reports += p.reports.length;
    }
    return [...map.values()].sort((x, y) => y.listings - x.listings);
  }, [state.properties]);

  return (
    <div>
      <h2 className="mb-md text-body-lg font-semibold">Landlords & agents ({landlords.length})</h2>
      <ul className="space-y-md">
        {landlords.map((l) => {
          const isVerified = verified[l.id] ?? l.verified;
          return (
            <li key={l.id} className="rounded-lg bg-paper p-md shadow-card">
              <div className="flex flex-wrap items-center gap-md">
                <Avatar name={l.name} size={48} tone={isVerified ? 'lavender' : 'cloud'} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-xs text-body-lg font-semibold">
                    {l.name}
                    {isVerified ? <Badge tone="forest" icon="check">Verified</Badge> : <Badge tone="quiet" icon="clock">Unverified</Badge>}
                    {l.reports > 0 && <Badge tone="primary" icon="flag">{l.reports} report</Badge>}
                  </p>
                  <p className="mt-xxs text-body-sm text-ink-soft">
                    {l.type}{l.agency ? ` · ${l.agency}` : ''} · joined {formatDate(l.joined)}
                  </p>
                  <div className="mt-xs flex flex-wrap gap-lg text-body-sm">
                    <span><span className="font-semibold">{l.listings}</span> <span className="text-ink-soft">listings</span></span>
                    <span><span className="font-semibold">{l.views.toLocaleString()}</span> <span className="text-ink-soft">views</span></span>
                    <span><span className="font-semibold">{l.rating}</span> <span className="text-ink-soft">rating</span></span>
                    <span><span className="font-semibold">{l.responseMins < 60 ? `${l.responseMins}m` : `${Math.round(l.responseMins / 60)}h`}</span> <span className="text-ink-soft">response</span></span>
                  </div>
                </div>
                <div className="flex gap-xs">
                  <button
                    onClick={() => { setVerified((v) => ({ ...v, [l.id]: !isVerified })); a.toast(isVerified ? 'Verification revoked' : 'Landlord verified'); }}
                    className="btn-secondary btn-sm"
                  >
                    <Icon name={isVerified ? 'x' : 'check'} size={14} />
                    {isVerified ? 'Revoke' : 'Verify'}
                  </button>
                  <button onClick={() => a.toast('Landlord suspended')} className="btn-secondary btn-sm">Suspend</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- Properties ---------------- */
function Properties() {
  const { state } = useApp();
  const a = useActions();
  const [tab, setTab] = useState('pending');
  const [q, setQ] = useState('');

  const list = state.properties
    .filter((p) => (tab === 'all' ? true : tab === 'pending' ? p.status === 'pending' : tab === 'active' ? p.status === 'active' : p.reports.length > 0))
    .filter((p) => `${p.title} ${p.area}`.toLowerCase().includes(q.toLowerCase()))
    .map(decorate);

  return (
    <div>
      <div className="mb-md flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap gap-xs">
          {[
            { v: 'pending', l: `Pending (${state.properties.filter((p) => p.status === 'pending').length})` },
            { v: 'active', l: 'Active' },
            { v: 'reported', l: `Reported (${state.properties.filter((p) => p.reports.length).length})` },
            { v: 'all', l: 'All' },
          ].map((o) => (
            <Chip key={o.v} on={tab === o.v} onClick={() => setTab(o.v)}>{o.l}</Chip>
          ))}
        </div>
        <div className="relative">
          <Icon name="search" size={15} className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search listings" className="field w-[220px] pl-[38px]" />
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon="home" title="Nothing in this queue" body="All clear. Check another tab." />
      ) : (
        <ul className="space-y-md">
          {list.map((p) => (
            <li key={p.id} className="rounded-lg bg-paper p-md shadow-card">
              <div className="flex flex-wrap items-start gap-md">
                <Link to={`/property/${p.id}`} className="h-[84px] w-[112px] shrink-0 overflow-hidden rounded-sm bg-hairline">
                  <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-xs">
                    <div className="min-w-0">
                      <Link to={`/property/${p.id}`} className="text-body-lg font-semibold transition-colors duration-fast hover:text-accent-lavender">
                        {p.title}
                      </Link>
                      <p className="mt-xxs text-body-sm text-ink-soft">
                        {p.area} · {p.uni.short} · {p.typeLabel} · {naira(p.price)}
                      </p>
                      <p className="mt-xxs text-caption-md text-ink-soft">
                        By {p.landlord.name} · listed {formatDate(p.listedAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-xxs">
                      {p.status === 'pending' && <Badge tone="quiet" icon="clock">Pending</Badge>}
                      {p.verified && <Badge tone="forest" icon="check">Verified</Badge>}
                      {p.reports.length > 0 && <Badge tone="primary" icon="flag">{p.reports.length}</Badge>}
                    </div>
                  </div>

                  {p.reports.length > 0 && (
                    <div className="mt-sm rounded-md bg-cloud px-md py-sm">
                      <p className="text-body-sm font-medium">Reported: {p.reports[0].reason}</p>
                      <p className="mt-xxs text-caption-md text-ink-soft">{p.reports[0].note}</p>
                    </div>
                  )}

                  <div className="mt-sm flex flex-wrap gap-xs">
                    {p.status === 'pending' ? (
                      <>
                        <button onClick={() => a.patchProperty(p.id, { status: 'active' }, 'Listing approved')} className="btn-secondary btn-sm">
                          <Icon name="check" size={14} /> Approve
                        </button>
                        <button onClick={() => a.removeProperty(p.id)} className="btn-secondary btn-sm">
                          <Icon name="x" size={14} /> Reject
                        </button>
                      </>
                    ) : (
                      <button onClick={() => a.patchProperty(p.id, { status: 'pending' }, 'Listing unpublished')} className="btn-secondary btn-sm">
                        Unpublish
                      </button>
                    )}
                    <button onClick={() => a.patchProperty(p.id, { verified: !p.verified }, p.verified ? 'Verification removed' : 'Property verified')} className="btn-secondary btn-sm">
                      <Icon name="shield" size={14} /> {p.verified ? 'Unverify' : 'Verify'}
                    </button>
                    <Link to={`/property/${p.id}`} className="btn-secondary btn-sm">
                      <Icon name="eye" size={14} /> Inspect
                    </Link>
                    <button onClick={() => a.removeProperty(p.id)} className="btn-secondary btn-sm">
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Verification queue ---------------- */
const STEPS = ['Landlord ID', 'Ownership proof', 'Photos match', 'Location pinned', 'Utilities confirmed'];

function Verification() {
  const { state } = useApp();
  const a = useActions();
  const queue = state.properties.filter((p) => !p.verified && p.status === 'active').slice(0, 8).map(decorate);
  const [checks, setChecks] = useState({});

  const toggle = (pid, step) =>
    setChecks((c) => {
      const cur = c[pid] || [];
      return { ...c, [pid]: cur.includes(step) ? cur.filter((s) => s !== step) : [...cur, step] };
    });

  if (queue.length === 0) {
    return <Empty icon="shield" title="Verification queue is clear" body="Every active listing has been through the five checks." />;
  }

  return (
    <div>
      <div className="mb-lg rounded-lg bg-accent-lavender-soft p-lg">
        <h2 className="text-body-lg font-semibold">The five checks</h2>
        <p className="mt-xs text-body-sm text-ink-soft">
          A listing only earns the badge when all five pass. Partial passes stay unverified.
        </p>
        <ol className="mt-md flex flex-wrap gap-xs">
          {STEPS.map((s, i) => (
            <li key={s} className="rounded-pill bg-paper px-sm py-xxs text-caption-md">
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      </div>

      <ul className="space-y-md">
        {queue.map((p) => {
          const done = checks[p.id] || [];
          const pct = (done.length / STEPS.length) * 100;
          return (
            <li key={p.id} className="rounded-lg bg-paper p-md shadow-card">
              <div className="flex flex-wrap items-start gap-md">
                <img src={p.images[0]} alt="" className="h-[76px] w-[100px] shrink-0 rounded-sm object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to={`/property/${p.id}`} className="text-body-lg font-semibold">{p.title}</Link>
                  <p className="mt-xxs text-body-sm text-ink-soft">
                    {p.landlord.name} · {p.area}, {p.uni.short}
                  </p>
                  <div className="mt-sm flex flex-wrap gap-xs">
                    {STEPS.map((s) => (
                      <button
                        key={s}
                        onClick={() => toggle(p.id, s)}
                        className={cn('chip text-caption-md', done.includes(s) && 'chip-on')}
                      >
                        {done.includes(s) && <Icon name="check" size={12} strokeWidth={3} />}
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="mt-sm flex items-center gap-md">
                    <div className="flex-1">
                      <Progress value={pct} tone={pct === 100 ? 'forest' : 'ink'} />
                    </div>
                    <span className="text-caption-md text-ink-soft">{done.length}/{STEPS.length}</span>
                    <button
                      disabled={done.length < STEPS.length}
                      onClick={() => a.patchProperty(p.id, { verified: true }, 'Property verified')}
                      className="btn-secondary btn-sm"
                    >
                      Grant badge
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- Reports ---------------- */
function Reports() {
  const { state } = useApp();
  const a = useActions();

  const fromProps = state.properties.flatMap((p) =>
    p.reports.map((r) => ({ ...r, propertyId: p.id, propertyTitle: p.title, image: p.images[0], landlord: p.landlord.name }))
  );
  const fromUsers = state.reports.map((r) => {
    const p = state.properties.find((x) => x.id === r.propertyId);
    return { ...r, image: p?.images[0] || '/img/p1.jpg', landlord: p?.landlord.name || 'Unknown', date: r.at };
  });
  const all = [...fromUsers, ...fromProps];

  if (all.length === 0) {
    return <Empty icon="flag" title="No open reports" body="Nothing flagged right now. Reports from students land here instantly." />;
  }

  return (
    <div>
      <div className="mb-md flex flex-wrap items-center justify-between gap-md">
        <h2 className="text-body-lg font-semibold">Open reports ({all.length})</h2>
        <Badge tone="primary" icon="clock">Target: reviewed within 24h</Badge>
      </div>

      <ul className="space-y-md">
        {all.map((r) => (
          <li key={r.id} className="rounded-lg bg-paper p-md shadow-card">
            <div className="flex flex-wrap items-start gap-md">
              <img src={r.image} alt="" className="h-[76px] w-[100px] shrink-0 rounded-sm object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-xs">
                  <div className="min-w-0">
                    <p className="text-body-lg font-semibold">{r.propertyTitle}</p>
                    <p className="mt-xxs text-body-sm text-ink-soft">Landlord: {r.landlord}</p>
                  </div>
                  <Badge tone="primary" icon="flag">{r.reason}</Badge>
                </div>
                <p className="mt-sm rounded-md bg-cloud px-md py-sm text-body-md">“{r.note || 'No extra detail given.'}”</p>
                <p className="mt-xxs text-caption-md text-ink-soft">
                  Reported {r.by ? `by ${r.by} ` : ''}{timeAgo(r.date || r.at)}
                </p>
                <div className="mt-sm flex flex-wrap gap-xs">
                  <Link to={`/property/${r.propertyId}`} className="btn-secondary btn-sm">
                    <Icon name="eye" size={14} /> Inspect listing
                  </Link>
                  <button onClick={() => a.patchProperty(r.propertyId, { status: 'pending', verified: false }, 'Listing pulled pending investigation')} className="btn-secondary btn-sm">
                    Take down
                  </button>
                  <button onClick={() => a.toast('Landlord contacted for explanation')} className="btn-secondary btn-sm">
                    Contact landlord
                  </button>
                  <button onClick={() => a.toast('Report dismissed as unfounded')} className="btn-secondary btn-sm">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Analytics ---------------- */
function Analytics() {
  const { state } = useApp();
  const active = state.properties.filter((p) => p.status === 'active');

  const avgByUni = UNIVERSITIES.map((u) => {
    const list = active.filter((p) => p.uniId === u.id);
    return { label: u.short, value: list.length ? Math.round(list.reduce((s, p) => s + p.price, 0) / list.length) : 0 };
  }).sort((a, b) => b.value - a.value);

  const searched = [
    { label: 'Akoka, UNILAG', value: 4820 },
    { label: 'Damico, OAU', value: 3910 },
    { label: 'Agbowo, UI', value: 3340 },
    { label: 'Samaru, ABU', value: 2780 },
    { label: 'Ekosodin, UNIBEN', value: 2210 },
    { label: 'Hilltop, UNN', value: 1640 },
  ];

  const mostViewed = [...active].sort((a, b) => b.views - a.views).slice(0, 6).map((p) => ({ label: p.title, value: p.views }));

  const newListings = [
    { label: 'Apr', value: 12 }, { label: 'May', value: 19 }, { label: 'Jun', value: 34 },
    { label: 'Jul', value: 51 }, { label: 'Aug', value: 68 }, { label: 'Sep', value: 29 },
  ];

  const enquiryTrend = [
    { label: 'W1', value: 82 }, { label: 'W2', value: 118 }, { label: 'W3', value: 164 },
    { label: 'W4', value: 210 }, { label: 'W5', value: 287 }, { label: 'W6', value: 246 },
  ];

  const avgAll = Math.round(active.reduce((s, p) => s + p.price, 0) / active.length);
  const avgTotal = Math.round(active.map(decorate).reduce((s, p) => s + p.cost.total, 0) / active.length);

  return (
    <div className="space-y-xl">
      <div className="grid min-w-0 gap-md sm:grid-cols-3">
        <StatTile label="Average rent" value={naira(avgAll)} icon="chart" tone="cloud" />
        <StatTile label="Average all-in cost" value={naira(avgTotal)} delta={`${Math.round(((avgTotal - avgAll) / avgAll) * 100)}% above advertised rent`} icon="scale" />
        <StatTile label="Verified share" value={`${Math.round((active.filter((p) => p.verified).length / active.length) * 100)}%`} icon="shield" tone="lavender" />
      </div>

      <div className="grid min-w-0 gap-lg lg:grid-cols-2">
        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Most searched locations</h2>
          <RankBars data={searched} tone="lavender" valueFormat={(v) => v.toLocaleString()} />
        </section>

        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Most viewed properties</h2>
          <RankBars data={mostViewed} tone="ink" valueFormat={(v) => v.toLocaleString()} />
        </section>

        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">Average rent by campus</h2>
          <BarChart data={avgByUni} tone="forest" valueFormat={(v) => naira(v)} />
        </section>

        <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
          <h2 className="mb-md text-body-lg font-semibold">New listings per month</h2>
          <BarChart data={newListings} tone="primary" />
        </section>
      </div>

      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="mb-md text-body-lg font-semibold">Enquiry trend</h2>
        <LineChart data={enquiryTrend} tone="lavender" />
        <p className="mt-md text-body-sm text-ink-soft">
          Enquiries climb steadily through August and dip once the session starts. Listings verified
          before July capture most of that demand.
        </p>
      </section>
    </div>
  );
}

/* ---------------- Settings ---------------- */
function Settings() {
  const a = useActions();
  const [s, setS] = useState({
    autoApprove: false,
    requireOwnership: true,
    hidePhone: true,
    reviewsAfterStay: true,
    maxCompare: '4',
    detour: '1.28',
  });

  return (
    <div className="max-w-[640px] space-y-lg">
      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="text-body-lg font-semibold">Moderation</h2>
        <div className="mt-md space-y-md">
          {[
            ['autoApprove', 'Auto-approve listings from verified landlords', 'Skips the queue for landlords with a clean record.'],
            ['requireOwnership', 'Require ownership proof before verification', 'Deed, tenancy agreement or management letter.'],
            ['hidePhone', 'Hide phone numbers until a student engages', 'Cuts down on cold-calling and scraping.'],
            ['reviewsAfterStay', 'Only allow reviews from confirmed stays', 'Prevents review bombing by competitors.'],
          ].map(([k, label, hint]) => (
            <div key={k} className="flex items-start justify-between gap-md border-b border-hairline pb-md last:border-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-body-md font-medium">{label}</p>
                <p className="mt-xxs text-body-sm text-ink-soft">{hint}</p>
              </div>
              <Toggle id={`s-${k}`} checked={s[k]} onChange={(v) => setS((x) => ({ ...x, [k]: v }))} />
            </div>
          ))}
        </div>
      </section>

      <section className="min-w-0 rounded-lg bg-paper p-lg shadow-card">
        <h2 className="text-body-lg font-semibold">Platform rules</h2>
        <div className="mt-md grid gap-md sm:grid-cols-2">
          <Field label="Max properties in compare" hint="Table gets unreadable past 4.">
            <Select value={s.maxCompare} onChange={(v) => setS((x) => ({ ...x, maxCompare: v }))} options={['2', '3', '4', '5'].map((v) => ({ value: v, label: v }))} />
          </Field>
          <Field label="Distance detour factor" hint="Multiplier applied to straight-line distance.">
            <Select value={s.detour} onChange={(v) => setS((x) => ({ ...x, detour: v }))} options={['1.15', '1.28', '1.40'].map((v) => ({ value: v, label: v }))} />
          </Field>
        </div>
      </section>

      <button onClick={() => a.toast('Settings saved')} className="btn-secondary btn-lg">Save settings</button>
    </div>
  );
}
