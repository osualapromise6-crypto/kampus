import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import Icon from './Icon';
import { Avatar } from './ui';
import { cn } from '../lib/cn';
import { timeAgo } from '../lib/format';

const STUDENT_NAV = [
  { to: '/search', label: 'Search' },
  { to: '/map', label: 'Map' },
  { to: '/favorites', label: 'Saved' },
  { to: '/compare', label: 'Compare' },
];

export default function Header() {
  const { state } = useApp();
  const a = useActions();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const bellRef = useRef(null);
  const menuRef = useRef(null);

  const unread = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setOpen(false);
    setBell(false);
    setMenu(false);
  }, [loc.pathname]);

  useEffect(() => {
    const onDoc = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBell(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className="sticky top-0 z-nav border-b border-hairline bg-canvas/92 backdrop-blur-md">
      <div className="shell flex h-[68px] items-center justify-between gap-md">
        <Link to="/" className="flex shrink-0 items-center gap-xs" aria-label="Kampus home">
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-pill bg-ink text-on-ink">
            <Icon name="home" size={18} strokeWidth={2} />
          </span>
          <span className="font-display text-[1.35rem] leading-none tracking-tight">kampus</span>
        </Link>

        <nav className="hidden items-center gap-xxs lg:flex">
          {STUDENT_NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => cn('nav-item', isActive && 'nav-item-active')}
            >
              {n.label}
              {n.to === '/compare' && state.compare.length > 0 && (
                <span className="ml-xxs rounded-pill bg-ink px-xxs text-caption-md text-on-ink">
                  {state.compare.length}
                </span>
              )}
            </NavLink>
          ))}
          <span className="mx-xs h-[20px] w-px bg-hairline-strong" />
          <NavLink to="/landlord" className={({ isActive }) => cn('nav-item', isActive && 'nav-item-active')}>
            List a property
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => cn('nav-item', isActive && 'nav-item-active')}>
            Admin
          </NavLink>
        </nav>

        <div className="flex items-center gap-xs">
          {/* notifications */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBell((v) => !v)}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              className="relative flex h-[44px] w-[44px] items-center justify-center rounded-pill text-ink transition-colors duration-fast hover:bg-hairline"
            >
              <Icon name="bell" size={20} />
              {unread > 0 && (
                <span className="absolute right-[9px] top-[9px] flex h-[16px] min-w-[16px] items-center justify-center rounded-pill bg-accent-lavender px-[3px] text-[10px] font-semibold text-on-ink">
                  {unread}
                </span>
              )}
            </button>
            {bell && (
              <div className="absolute right-0 top-[52px] w-[min(90vw,340px)] animate-pop-in overflow-hidden rounded-md bg-paper shadow-soft-lift">
                <div className="flex items-center justify-between border-b border-hairline px-md py-sm">
                  <span className="text-button-sm uppercase text-ink-soft">Notifications</span>
                  {unread > 0 && (
                    <button onClick={a.readAllNotifications} className="text-caption-md text-ink underline underline-offset-2">
                      Mark all read
                    </button>
                  )}
                </div>
                <ul className="max-h-[340px] overflow-y-auto">
                  {state.notifications.length === 0 && (
                    <li className="px-md py-lg text-center text-body-sm text-ink-soft">Nothing yet.</li>
                  )}
                  {state.notifications.map((n) => (
                    <li key={n.id} className="border-b border-hairline last:border-0">
                      <button
                        onClick={() => { a.readNotification(n.id); nav(n.to || '/'); }}
                        className="flex w-full items-start gap-sm px-md py-sm text-left transition-colors duration-fast hover:bg-canvas"
                      >
                        <span className={cn('mt-xxs flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-pill', n.read ? 'bg-hairline text-ink-soft' : 'bg-primary text-ink')}>
                          <Icon name={n.icon} size={15} />
                        </span>
                        <span className="min-w-0">
                          <span className={cn('block text-body-sm', !n.read && 'font-medium')}>{n.title}</span>
                          <span className="mt-[2px] block text-caption-md text-ink-soft">{n.body}</span>
                          <span className="mt-xxs block text-caption-md text-ink-soft">{timeAgo(n.at)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* account */}
          {state.user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenu((v) => !v)}
                className="flex h-[44px] items-center gap-xs rounded-pill pl-xxs pr-sm transition-colors duration-fast hover:bg-hairline"
              >
                <Avatar name={state.user.name} size={34} />
                <span className="hidden text-body-sm sm:inline">{state.user.name.split(' ')[0]}</span>
                <Icon name="chevronDown" size={14} className="text-ink-soft" />
              </button>
              {menu && (
                <div className="absolute right-0 top-[52px] w-[220px] animate-pop-in overflow-hidden rounded-md bg-paper py-xxs shadow-soft-lift">
                  {[
                    { to: '/profile', label: 'My profile', icon: 'user' },
                    { to: '/favorites', label: 'Saved properties', icon: 'heart' },
                    { to: '/enquiries', label: 'My enquiries', icon: 'chat' },
                    { to: '/viewings', label: 'Viewing requests', icon: 'calendar' },
                  ].map((i) => (
                    <Link key={i.to} to={i.to} className="flex items-center gap-sm px-md py-sm text-body-sm transition-colors duration-fast hover:bg-canvas">
                      <Icon name={i.icon} size={16} className="text-ink-soft" />
                      {i.label}
                    </Link>
                  ))}
                  <div className="my-xxs border-t border-hairline" />
                  <button
                    onClick={() => { a.logout(); nav('/'); }}
                    className="flex w-full items-center gap-sm px-md py-sm text-left text-body-sm transition-colors duration-fast hover:bg-canvas"
                  >
                    <Icon name="logout" size={16} className="text-ink-soft" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-secondary btn-sm hidden sm:inline-flex">
              Log in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-pill text-ink transition-colors duration-fast hover:bg-hairline lg:hidden"
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-overlay lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[min(86vw,340px)] animate-slide-in flex-col bg-paper">
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-hairline px-md">
              <span className="font-display text-[1.2rem]">Menu</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-pill transition-colors duration-fast hover:bg-hairline"
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-md py-md">
              <p className="label">Find a place</p>
              {STUDENT_NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    cn('flex min-h-[44px] items-center rounded-pill px-md text-body-md transition-colors duration-fast hover:bg-hairline', isActive && 'bg-hairline font-medium')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <p className="label mt-lg">My account</p>
              {[
                { to: '/profile', label: 'Profile' },
                { to: '/enquiries', label: 'Enquiries' },
                { to: '/viewings', label: 'Viewings' },
              ].map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    cn('flex min-h-[44px] items-center rounded-pill px-md text-body-md transition-colors duration-fast hover:bg-hairline', isActive && 'bg-hairline font-medium')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <p className="label mt-lg">Dashboards</p>
              {[
                { to: '/landlord', label: 'Landlord / agent' },
                { to: '/admin', label: 'Admin' },
              ].map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    cn('flex min-h-[44px] items-center rounded-pill px-md text-body-md transition-colors duration-fast hover:bg-hairline', isActive && 'bg-hairline font-medium')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div className="shrink-0 border-t border-hairline p-md">
              {state.user ? (
                <button onClick={() => { a.logout(); nav('/'); }} className="btn-secondary w-full">
                  Log out
                </button>
              ) : (
                <Link to="/login" className="btn-secondary w-full">
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
