import { Link } from 'react-router-dom';
import Icon from './Icon';
import { UNIVERSITIES } from '../data/universities';

const COLS = [
  {
    title: 'Students',
    links: [
      { to: '/search', label: 'Search rooms' },
      { to: '/map', label: 'Map search' },
      { to: '/compare', label: 'Compare properties' },
      { to: '/favorites', label: 'Saved list' },
      { to: '/budget', label: 'Budget calculator' },
    ],
  },
  {
    title: 'Landlords',
    links: [
      { to: '/landlord', label: 'Dashboard' },
      { to: '/landlord/new', label: 'Add a property' },
      { to: '/landlord/enquiries', label: 'Enquiries' },
      { to: '/landlord/viewings', label: 'Viewing requests' },
    ],
  },
  {
    title: 'Trust & safety',
    links: [
      { to: '/safety', label: 'How we verify' },
      { to: '/safety#report', label: 'Report a listing' },
      { to: '/safety#scams', label: 'Avoiding scams' },
      { to: '/admin', label: 'Admin console' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-on-ink">
      <div className="shell py-xxl">
        <div className="grid gap-xl md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-xs">
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-pill bg-primary text-ink">
                <Icon name="home" size={18} strokeWidth={2} />
              </span>
              <span className="font-display text-[1.35rem] leading-none">kampus</span>
            </div>
            <p className="mt-md max-w-[38ch] text-body-sm text-on-ink/70">
              Student housing you can actually trust. Verified listings, real distances, and the
              total cost — not just the advertised rent.
            </p>
            <div className="mt-lg flex flex-wrap gap-xs">
              {['Verified listings', 'No hidden fees', 'Real reviews'].map((t) => (
                <span key={t} className="rounded-pill border border-on-ink/25 px-sm py-xxs text-caption-md text-on-ink/80">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="mb-md text-button-sm uppercase text-on-ink/50">{c.title}</h3>
              <ul className="space-y-xs">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="cursor-pointer rounded-pill text-body-sm text-on-ink/85 transition-colors duration-fast hover:text-on-ink"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-xxl border-t border-on-ink/15 pt-lg">
          <h3 className="mb-sm text-button-sm uppercase text-on-ink/50">Campuses we cover</h3>
          <div className="flex flex-wrap gap-x-lg gap-y-xs">
            {UNIVERSITIES.map((u) => (
              <Link
                key={u.id}
                to={`/search?uni=${u.id}`}
                className="cursor-pointer text-body-sm text-on-ink/70 transition-colors duration-fast hover:text-on-ink"
              >
                {u.short} — {u.city}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-xl flex flex-wrap items-center justify-between gap-md border-t border-on-ink/15 pt-lg">
          <p className="text-caption-md text-on-ink/50">
            © 2026 Kampus. A portfolio project — listings and people shown are fictional.
          </p>
          <div className="flex gap-lg">
            {['Terms', 'Privacy', 'Contact'].map((t) => (
              <span key={t} className="cursor-pointer text-caption-md text-on-ink/50 transition-colors duration-fast hover:text-on-ink">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
