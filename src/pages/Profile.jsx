import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import { UNIVERSITIES } from '../data/universities';
import Icon from '../components/Icon';
import { Avatar, Field, Select, Toggle, Empty, StatTile } from '../components/ui';
import { timeAgo } from '../lib/format';

export default function Profile() {
  const { state } = useApp();
  const a = useActions();
  const u = state.user;
  const [tab, setTab] = useState('profile');
  const [prefs, setPrefs] = useState({
    matchAlerts: true,
    priceDrops: true,
    viewingUpdates: true,
    newsletter: false,
  });

  if (!u) {
    return (
      <div className="shell py-section">
        <Empty
          icon="user"
          title="You are not logged in"
          body="Log in to manage your profile, saved homes, enquiries and viewing appointments."
          action={<Link to="/login" className="btn-secondary">Log in</Link>}
        />
      </div>
    );
  }

  const unread = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="shell py-xl">
      <div className="mb-xl flex flex-wrap items-center gap-md">
        <Avatar name={u.name} size={72} tone="lavender" />
        <div className="min-w-0 flex-1">
          <h1 className="text-display-sm">{u.name}</h1>
          <p className="mt-xxs text-body-md text-ink-soft">
            {u.email} · {u.role === 'student' ? `${u.level || 'Student'}, ${(u.school || 'oau').toUpperCase()}` : u.role}
          </p>
        </div>
        <button onClick={a.logout} className="btn-secondary btn-sm">
          <Icon name="logout" size={15} />
          Log out
        </button>
      </div>

      <div className="mb-xl grid gap-md sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Saved" value={state.favorites.length} icon="heart" tone="cloud" />
        <StatTile label="Comparing" value={state.compare.length} icon="scale" />
        <StatTile label="Enquiries" value={state.enquiries.length} icon="chat" />
        <StatTile label="Viewings" value={state.viewings.length} icon="calendar" tone="lavender" />
      </div>

      <div className="mb-lg flex flex-wrap gap-xxs border-b border-hairline">
        {[
          { v: 'profile', l: 'Profile', icon: 'user' },
          { v: 'notifications', l: `Notifications${unread ? ` (${unread})` : ''}`, icon: 'bell' },
          { v: 'preferences', l: 'Preferences', icon: 'settings' },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v)}
            className={`-mb-px flex cursor-pointer items-center gap-xs border-b-2 px-md py-sm text-body-md transition-colors duration-fast ${
              tab === t.v ? 'border-ink font-medium text-ink' : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            <Icon name={t.icon} size={16} />
            {t.l}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="grid gap-xl lg:grid-cols-[1fr_320px]">
          <form
            onSubmit={(e) => { e.preventDefault(); a.toast('Profile updated'); }}
            className="space-y-md rounded-lg bg-paper p-lg shadow-card"
          >
            <h2 className="text-body-lg font-semibold">Edit your details</h2>
            <div className="grid gap-md sm:grid-cols-2">
              <Field label="Full name">
                <input defaultValue={u.name} onBlur={(e) => a.updateProfile({ name: e.target.value })} className="field" />
              </Field>
              <Field label="Email">
                <input defaultValue={u.email} onBlur={(e) => a.updateProfile({ email: e.target.value })} className="field" />
              </Field>
              <Field label="Phone">
                <input defaultValue={u.phone} onBlur={(e) => a.updateProfile({ phone: e.target.value })} className="field" />
              </Field>
              <Field label="Level">
                <Select
                  value={u.level || '300 level'}
                  onChange={(v) => a.updateProfile({ level: v })}
                  options={['100 level', '200 level', '300 level', '400 level', '500 level', 'Postgraduate'].map((l) => ({ value: l, label: l }))}
                />
              </Field>
              <Field label="School" className="sm:col-span-2">
                <Select
                  value={u.school || 'oau'}
                  onChange={(v) => a.updateProfile({ school: v })}
                  options={UNIVERSITIES.map((x) => ({ value: x.id, label: `${x.short} — ${x.name}` }))}
                />
              </Field>
            </div>
            <button type="submit" className="btn-secondary">Save changes</button>
          </form>

          <aside className="rounded-lg bg-cloud p-lg">
            <h3 className="text-body-lg font-semibold">Stay safe</h3>
            <ul className="mt-md space-y-sm text-body-sm text-ink-soft">
              {[
                'Never pay rent or an inspection fee before you physically see the room.',
                'Insist on a signed tenancy agreement, even for a single room.',
                'Meet agents during the day and bring someone with you.',
                'If a price looks too good for that area, it usually is.',
              ].map((t) => (
                <li key={t} className="flex gap-xs">
                  <Icon name="check" size={15} className="mt-[3px] shrink-0 text-accent-forest" strokeWidth={2.6} />
                  {t}
                </li>
              ))}
            </ul>
            <Link to="/safety" className="btn-secondary btn-sm mt-lg w-full">Read the safety guide</Link>
          </aside>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="rounded-lg bg-paper shadow-card">
          <div className="flex items-center justify-between border-b border-hairline px-lg py-md">
            <h2 className="text-body-lg font-semibold">Recent activity</h2>
            {unread > 0 && (
              <button onClick={a.readAllNotifications} className="cursor-pointer text-body-sm underline underline-offset-2">
                Mark all read
              </button>
            )}
          </div>
          <ul>
            {state.notifications.map((n) => (
              <li key={n.id} className="flex items-start gap-md border-b border-hairline px-lg py-md last:border-0">
                <span className={`mt-xxs flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-pill ${n.read ? 'bg-hairline text-ink-soft' : 'bg-primary text-ink'}`}>
                  <Icon name={n.icon} size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-body-md ${!n.read && 'font-medium'}`}>{n.title}</p>
                  <p className="mt-xxs text-body-sm text-ink-soft">{n.body}</p>
                  <p className="mt-xxs text-caption-md text-ink-soft">{timeAgo(n.at)}</p>
                </div>
                <Link to={n.to || '/'} className="btn-secondary btn-sm shrink-0">View</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'preferences' && (
        <div className="max-w-[560px] space-y-lg rounded-lg bg-paper p-lg shadow-card">
          <h2 className="text-body-lg font-semibold">What should we tell you about?</h2>
          {[
            ['matchAlerts', 'New homes matching a saved search', 'We check hourly and only send real matches.'],
            ['priceDrops', 'Price changes on saved properties', 'Including when extra fees change.'],
            ['viewingUpdates', 'Viewing request updates', 'When an agent accepts, declines or reschedules.'],
            ['newsletter', 'Housing tips before the session starts', 'A short monthly email. Easy to turn off.'],
          ].map(([k, label, hint]) => (
            <div key={k} className="flex items-start justify-between gap-md border-b border-hairline pb-md last:border-0">
              <div className="min-w-0">
                <p className="text-body-md font-medium">{label}</p>
                <p className="mt-xxs text-body-sm text-ink-soft">{hint}</p>
              </div>
              <Toggle id={`p-${k}`} checked={prefs[k]} onChange={(v) => setPrefs((s) => ({ ...s, [k]: v }))} />
            </div>
          ))}
          <button onClick={() => a.toast('Preferences saved')} className="btn-secondary">Save preferences</button>
        </div>
      )}
    </div>
  );
}
