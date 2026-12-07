import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useActions } from '../store/AppStore';
import Icon from '../components/Icon';
import { Field } from '../components/ui';
import { cn } from '../lib/cn';

const ROLES = [
  { v: 'student', label: 'Student', icon: 'user', to: '/search', blurb: 'Find and book a room' },
  { v: 'landlord', label: 'Landlord / agent', icon: 'building', to: '/landlord', blurb: 'List and manage properties' },
  { v: 'admin', label: 'Admin', icon: 'shield', to: '/admin', blurb: 'Moderate the platform' },
];

export default function Login() {
  const a = useActions();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('oau');

  const submit = (e) => {
    e.preventDefault();
    const chosen = ROLES.find((r) => r.v === role);
    a.login({
      name: name.trim() || (role === 'student' ? 'Tolu Adeyemi' : role === 'landlord' ? 'Chinelo Okafor' : 'Admin User'),
      email: email.trim() || `${role}@kampus.ng`,
      role,
      school,
      phone: '+234 800 000 0000',
      level: '300 level',
      joined: new Date().toISOString(),
    });
    nav(chosen.to);
  };

  return (
    <div className="shell py-xxl">
      <div className="mx-auto grid max-w-[960px] items-center gap-xxl lg:grid-cols-[1fr_400px]">
        <div className="hidden lg:block">
          <h1 className="font-display text-display-lg text-balance">
            {mode === 'login' ? 'Welcome back.' : 'Two minutes to set up.'}
          </h1>
          <p className="mt-lg max-w-prose text-body-md text-ink-soft">
            An account keeps your shortlist, your enquiries and your viewing appointments in one
            place — and lets us alert you when a matching room drops.
          </p>
          <ul className="mt-xl space-y-md">
            {[
              ['heart', 'Save properties across devices'],
              ['bell', 'Alerts on price changes and new matches'],
              ['calendar', 'Track every viewing you booked'],
              ['shield', 'Report listings that look wrong'],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-sm text-body-md">
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-pill bg-cloud">
                  <Icon name={icon} size={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-paper p-lg shadow-soft-lift">
          <div className="flex rounded-pill bg-canvas p-[3px]">
            {[
              { v: 'login', l: 'Log in' },
              { v: 'signup', l: 'Sign up' },
            ].map((t) => (
              <button
                key={t.v}
                onClick={() => setMode(t.v)}
                className={cn(
                  'flex-1 cursor-pointer rounded-pill py-xs text-button-md transition-colors duration-fast',
                  mode === t.v ? 'bg-ink text-on-ink' : 'text-ink hover:bg-hairline'
                )}
              >
                {t.l}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-lg space-y-md">
            <Field label="I am a">
              <div className="space-y-xs">
                {ROLES.map((r) => (
                  <button
                    key={r.v}
                    type="button"
                    onClick={() => setRole(r.v)}
                    className={cn(
                      'flex w-full items-center gap-sm rounded-md border-2 p-sm text-left transition-colors duration-fast',
                      role === r.v ? 'border-ink bg-cloud' : 'border-hairline-strong hover:border-ink'
                    )}
                  >
                    <span className={cn('flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-pill', role === r.v ? 'bg-ink text-on-ink' : 'bg-canvas text-ink')}>
                      <Icon name={r.icon} size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-body-md font-medium">{r.label}</span>
                      <span className="block text-caption-md text-ink-soft">{r.blurb}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Field>

            {mode === 'signup' && (
              <Field label="Full name">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tolu Adeyemi" className="field" />
              </Field>
            )}

            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@student.edu.ng"
                className="field"
              />
            </Field>

            <Field label="Password">
              <input type="password" placeholder="••••••••" className="field" />
            </Field>

            {mode === 'signup' && role === 'student' && (
              <Field label="My school">
                <select value={school} onChange={(e) => setSchool(e.target.value)} className="field cursor-pointer">
                  {['oau', 'unilag', 'ui', 'unn', 'abu', 'futa', 'covenant', 'uniben'].map((s) => (
                    <option key={s} value={s}>{s.toUpperCase()}</option>
                  ))}
                </select>
              </Field>
            )}

            <button type="submit" className="btn-secondary w-full btn-lg">
              {mode === 'login' ? 'Log in' : 'Create account'}
              <Icon name="arrowRight" size={16} />
            </button>

            <p className="text-center text-caption-md text-ink-soft">
              Demo project — no real credentials needed. Just pick a role and continue.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
