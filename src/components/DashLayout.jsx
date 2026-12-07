import { NavLink } from 'react-router-dom';
import Icon from './Icon';
import { cn } from '../lib/cn';

export default function DashLayout({ title, subtitle, nav, badge, children, actions }) {
  return (
    <div className="shell py-xl">
      <div className="mb-lg flex flex-wrap items-end justify-between gap-md">
        <div>
          <p className="flex items-center gap-xs text-button-sm uppercase text-ink-soft">
            {badge}
          </p>
          <h1 className="mt-xxs text-display-sm">{title}</h1>
          {subtitle && <p className="mt-xs max-w-prose text-body-md text-ink-soft">{subtitle}</p>}
        </div>
        {actions}
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-xl lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* the rail scrolls horizontally on small screens; sticky only kicks in on lg */}
        <aside className="min-w-0 lg:sticky lg:top-[84px] lg:self-start">
          <nav className="flex max-w-full gap-xxs overflow-x-auto rounded-pill bg-paper p-[4px] shadow-card no-scrollbar lg:flex-col lg:overflow-visible lg:rounded-lg lg:p-sm">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[40px] shrink-0 cursor-pointer items-center gap-xs whitespace-nowrap rounded-pill px-md text-body-sm transition-colors duration-fast',
                    isActive ? 'bg-ink text-on-ink' : 'text-ink hover:bg-hairline'
                  )
                }
              >
                <Icon name={n.icon} size={16} />
                {n.label}
                {n.count > 0 && (
                  <span className="ml-auto rounded-pill bg-primary px-xs text-caption-md text-ink">
                    {n.count}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
