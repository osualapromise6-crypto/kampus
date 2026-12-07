import { useState } from 'react';
import { useApp, useActions } from '../store/AppStore';
import Icon from './Icon';
import { Avatar, Field, Stars } from './ui';
import { cn } from '../lib/cn';
import { naira } from '../lib/format';

const QUICK = [
  'Is this still available?',
  'Is the price negotiable?',
  'What is the total move-in cost?',
  'How is light and water really?',
];

export default function ContactPanel({ p }) {
  const { state } = useApp();
  const a = useActions();
  const [tab, setTab] = useState('enquiry');
  const [msg, setMsg] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:00');
  const [people, setPeople] = useState(1);
  const [sent, setSent] = useState(null);

  const name = state.user?.name || 'Guest student';

  const sendEnquiry = (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    a.addEnquiry({
      id: 'e' + Date.now(),
      propertyId: p.id,
      propertyTitle: p.title,
      image: p.images[0],
      agent: p.landlord.name,
      message: msg.trim(),
      at: new Date().toISOString(),
      status: 'sent',
      from: name,
    });
    setSent('enquiry');
    setMsg('');
  };

  const requestViewing = (e) => {
    e.preventDefault();
    if (!date) return;
    a.addViewing({
      id: 'v' + Date.now(),
      propertyId: p.id,
      propertyTitle: p.title,
      image: p.images[0],
      agent: p.landlord.name,
      date,
      time,
      people: Number(people),
      status: 'pending',
      at: new Date().toISOString(),
      from: name,
    });
    setSent('viewing');
    setDate('');
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="rounded-lg bg-paper p-lg shadow-card">
      <div className="flex items-start gap-sm">
        <Avatar name={p.landlord.name} size={48} tone="lavender" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-xxs text-body-md font-semibold">
            {p.landlord.name}
            {p.landlord.verified && (
              <span className="text-accent-forest" title="Identity verified">
                <Icon name="check" size={14} strokeWidth={3} />
              </span>
            )}
          </p>
          <p className="text-body-sm text-ink-soft">
            {p.landlord.type}
            {p.landlord.agency ? ` · ${p.landlord.agency}` : ''}
          </p>
          <div className="mt-xxs flex items-center gap-xs">
            <Stars value={p.landlord.rating} size={12} />
            <span className="text-caption-md text-ink-soft">{p.landlord.rating}</span>
          </div>
        </div>
      </div>

      <p className="mt-md flex items-center gap-xxs rounded-md bg-cloud px-sm py-xs text-caption-md">
        <Icon name="clock" size={13} />
        Typically replies in {p.landlord.responseMins < 60 ? `${p.landlord.responseMins} min` : `${Math.round(p.landlord.responseMins / 60)} hr`}
      </p>

      {/* tabs */}
      <div className="mt-lg flex rounded-pill bg-canvas p-[3px]">
        {[
          { v: 'enquiry', label: 'Send enquiry', icon: 'chat' },
          { v: 'viewing', label: 'Book viewing', icon: 'calendar' },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => { setTab(t.v); setSent(null); }}
            aria-pressed={tab === t.v}
            className={cn(
              'flex flex-1 cursor-pointer items-center justify-center gap-xxs rounded-pill py-xs text-button-md transition-colors duration-fast',
              tab === t.v ? 'bg-ink text-on-ink' : 'text-ink hover:bg-hairline'
            )}
          >
            <Icon name={t.icon} size={15} />
            {t.label}
          </button>
        ))}
      </div>

      {sent === tab ? (
        <div className="mt-lg rounded-md bg-cloud p-md text-center">
          <span className="mx-auto flex h-[44px] w-[44px] items-center justify-center rounded-pill bg-accent-forest text-on-ink">
            <Icon name="check" size={22} strokeWidth={2.6} />
          </span>
          <p className="mt-sm text-body-md font-semibold">
            {tab === 'enquiry' ? 'Enquiry sent' : 'Viewing requested'}
          </p>
          <p className="mt-xxs text-body-sm text-ink-soft">
            {tab === 'enquiry'
              ? `${p.landlord.name} will reply in the app. You will get a notification.`
              : 'The agent will confirm or suggest another time.'}
          </p>
          <button onClick={() => setSent(null)} className="btn-secondary btn-sm mt-md">
            Send another
          </button>
        </div>
      ) : tab === 'enquiry' ? (
        <form onSubmit={sendEnquiry} className="mt-lg space-y-md">
          <div className="flex flex-wrap gap-xxs">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setMsg(q)}
                className="cursor-pointer rounded-pill border border-hairline-strong px-sm py-[5px] text-caption-md transition-colors duration-fast hover:border-ink"
              >
                {q}
              </button>
            ))}
          </div>
          <Field label="Your message">
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={4}
              placeholder={`Hi ${p.landlord.name.split(' ')[0]}, I am interested in ${p.title}…`}
              className="field-area resize-none"
            />
          </Field>
          <button type="submit" disabled={!msg.trim()} className="btn-secondary w-full btn-lg">
            <Icon name="chat" size={17} />
            Send enquiry
          </button>
        </form>
      ) : (
        <form onSubmit={requestViewing} className="mt-lg space-y-md">
          <Field label="Preferred date">
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="field" required />
          </Field>
          <Field label="Time">
            <div className="flex flex-wrap gap-xxs">
              {['09:00', '11:00', '13:00', '15:00', '17:00'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTime(t)}
                  className={cn(
                    'min-h-[36px] cursor-pointer rounded-pill border px-sm text-body-sm transition-colors duration-fast',
                    time === t ? 'border-ink bg-ink text-on-ink' : 'border-hairline-strong hover:border-ink'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>
          <Field label="People attending" hint="Bringing a parent or a friend is a good idea.">
            <div className="flex items-center gap-sm">
              <button
                type="button"
                onClick={() => setPeople((n) => Math.max(1, n - 1))}
                aria-label="Fewer people"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-pill border-2 border-ink transition-colors duration-fast hover:bg-ink hover:text-on-ink"
              >
                <Icon name="minus" size={16} />
              </button>
              <span className="w-[28px] text-center text-body-lg font-semibold">{people}</span>
              <button
                type="button"
                onClick={() => setPeople((n) => Math.min(6, n + 1))}
                aria-label="More people"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-pill border-2 border-ink transition-colors duration-fast hover:bg-ink hover:text-on-ink"
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </Field>
          <button type="submit" disabled={!date} className="btn-secondary w-full btn-lg">
            <Icon name="calendar" size={17} />
            Request viewing
          </button>
        </form>
      )}

      {/* phone reveal — hidden until intent is shown */}
      <div className="mt-lg border-t border-hairline pt-md">
        {revealed ? (
          <a href="tel:+2348000000000" className="btn-secondary w-full">
            <Icon name="phone" size={16} />
            +234 800 000 0000
          </a>
        ) : (
          <button onClick={() => setRevealed(true)} className="btn-secondary w-full">
            <Icon name="phone" size={16} />
            Show phone number
          </button>
        )}
        <p className="mt-xs text-caption-md text-ink-soft">
          Never send money before you inspect the property in person.
        </p>
      </div>
    </div>
  );
}
