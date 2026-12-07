import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import Icon from '../components/Icon';
import { Field, Badge, Select } from '../components/ui';
import Curve from '../components/Curve';
import { cn } from '../lib/cn';

const CHECKS = [
  { icon: 'user', title: 'Landlord identity', body: 'Government ID matched against the name on the property documents. Agents also submit their agency registration.' },
  { icon: 'building', title: 'Property ownership', body: 'We ask for a deed, a tenancy agreement or a management letter proving they can legally let the place.' },
  { icon: 'camera', title: 'Photos are real', body: 'Every image is reverse-checked and cross-referenced with our own site visit. Stock photos get rejected.' },
  { icon: 'pin', title: 'Location is accurate', body: 'A field agent pins the exact coordinates on site, which is how our distance figures stay honest.' },
  { icon: 'bolt', title: 'Utilities claimed', body: 'If a listing says prepaid meter and borehole, we confirm both exist before the badge goes up.' },
];

const SCAM_SIGNS = [
  'Asks for rent or a “reservation fee” before you see the property',
  'Refuses a video call or in-person inspection',
  'Price is far below everything else in that area',
  'Photos look like a hotel or a foreign apartment',
  'Only communicates on WhatsApp and avoids the app',
  'Pressures you to pay today because “someone else is coming”',
];

const REASONS = ['Fake listing', 'Fake photos', 'Wrong location', 'Suspicious landlord', 'Incorrect price'];

export default function Safety() {
  const { state } = useApp();
  const a = useActions();
  const [reason, setReason] = useState(REASONS[0]);
  const [propId, setPropId] = useState('');
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const p = state.properties.find((x) => x.id === propId);
    a.addReport({
      id: 'rep' + Date.now(),
      propertyId: propId || 'unknown',
      propertyTitle: p?.title || 'Unlisted / other',
      reason,
      note,
      at: new Date().toISOString(),
      status: 'open',
    });
    setDone(true);
    setNote('');
  };

  return (
    <>
      <section className="bg-cloud pb-xxl pt-xxl">
        <div className="shell">
          <Badge tone="forest" icon="shield" className="mb-md">Trust & safety</Badge>
          <h1 className="max-w-[18ch] font-display text-display-lg">
            A verified badge means we checked, not that they paid.
          </h1>
          <p className="mt-lg max-w-prose text-body-md text-ink-soft">
            Housing scams take real money from students every session. Here is exactly what we
            verify, what we cannot verify, and how to report anything that looks wrong.
          </p>
        </div>
      </section>

      <Curve from="canvas" height={90} />

      <section className="bg-canvas pb-section">
        <div className="shell">
          <h2 className="text-display-sm">What the badge covers</h2>
          <div className="mt-lg grid gap-lg md:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map((c) => (
              <div key={c.title} className="card">
                <span className="flex h-[42px] w-[42px] items-center justify-center rounded-pill bg-accent-forest text-on-ink">
                  <Icon name={c.icon} size={19} />
                </span>
                <h3 className="mt-md text-body-lg font-semibold">{c.title}</h3>
                <p className="mt-xs text-body-sm text-ink-soft">{c.body}</p>
              </div>
            ))}
            <div className="rounded-md border-2 border-dashed border-hairline-strong p-md">
              <span className="flex h-[42px] w-[42px] items-center justify-center rounded-pill bg-hairline text-ink">
                <Icon name="x" size={19} />
              </span>
              <h3 className="mt-md text-body-lg font-semibold">What we cannot promise</h3>
              <p className="mt-xs text-body-sm text-ink-soft">
                We do not guarantee the landlord will be pleasant, that NEPA will behave, or that
                the room will stay as clean as the photos. That is what reviews are for.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="scams" className="bg-accent-lavender-soft py-section">
        <div className="shell grid gap-xxl lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-display-sm">Six signs it is a scam</h2>
            <p className="mt-xs max-w-prose text-body-md text-ink-soft">
              If you see even one of these, stop and report the listing before you send anything.
            </p>
            <ul className="mt-lg space-y-sm">
              {SCAM_SIGNS.map((s, i) => (
                <li key={s} className="flex items-start gap-sm rounded-md bg-paper p-md shadow-card">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-pill bg-ink text-caption-md text-on-ink">
                    {i + 1}
                  </span>
                  <span className="text-body-md">{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border-2 border-accent-lavender bg-paper p-lg" id="report">
            {done ? (
              <div className="py-xl text-center">
                <span className="mx-auto flex h-[56px] w-[56px] items-center justify-center rounded-pill bg-accent-forest text-on-ink">
                  <Icon name="check" size={28} strokeWidth={2.6} />
                </span>
                <h2 className="mt-md text-display-sm">Report received</h2>
                <p className="mt-xs text-body-md text-ink-soft">
                  Our review team looks at every report within 24 hours. If it checks out, the
                  listing comes down and the landlord loses their badge.
                </p>
                <button onClick={() => setDone(false)} className="btn-secondary mt-lg">
                  Report something else
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-md">
                <h2 className="flex items-center gap-xs text-display-sm">
                  <Icon name="flag" size={22} />
                  Report a listing
                </h2>
                <p className="text-body-sm text-ink-soft">
                  Anonymous. You do not need an account.
                </p>
                <Field label="What is wrong?">
                  <div className="flex flex-wrap gap-xs">
                    {REASONS.map((r) => (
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
                <Field label="Which property?" hint="Leave blank if it was somewhere else.">
                  <Select
                    value={propId}
                    onChange={setPropId}
                    options={[
                      { value: '', label: 'Select a listing…' },
                      ...state.properties.slice(0, 40).map((p) => ({ value: p.id, label: `${p.title} — ${p.area}` })),
                    ]}
                  />
                </Field>
                <Field label="What happened?">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={4}
                    placeholder="He asked me to transfer ₦30,000 before showing me the room…"
                    className="field-area resize-none"
                  />
                </Field>
                <button type="submit" className="btn-secondary w-full btn-lg">
                  Submit report
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="bg-canvas py-section">
        <div className="shell flex flex-wrap items-center justify-between gap-lg">
          <div className="max-w-prose">
            <h2 className="text-display-sm">Golden rule</h2>
            <p className="mt-xs text-body-md text-ink-soft">
              No money changes hands until you have stood inside the room, met the landlord, and
              signed something with both your names on it. Every single time.
            </p>
          </div>
          <Link to="/search" className="btn-secondary btn-lg">
            Browse verified listings
            <Icon name="arrowRight" size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
