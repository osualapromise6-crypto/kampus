import { Link, useLocation } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import Icon from './Icon';
import { naira } from '../lib/format';

export default function CompareBar() {
  const { state } = useApp();
  const a = useActions();
  const loc = useLocation();

  if (loc.pathname === '/compare' || state.compare.length === 0) return null;
  const items = state.compare
    .map((id) => state.properties.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="sticky bottom-0 z-nav border-t border-hairline bg-paper/95 backdrop-blur-md">
      <div className="shell flex items-center gap-md py-sm">
        <div className="flex min-w-0 flex-1 items-center gap-xs overflow-x-auto no-scrollbar">
          <span className="hidden shrink-0 text-button-sm uppercase text-ink-soft sm:inline">
            Comparing
          </span>
          {items.map((p) => (
            <span
              key={p.id}
              className="flex shrink-0 items-center gap-xs rounded-pill border border-hairline-strong py-[3px] pl-[3px] pr-xs"
            >
              <img src={p.images[0]} alt="" className="h-[28px] w-[28px] rounded-pill object-cover" />
              <span className="max-w-[120px] truncate text-caption-md">{p.title}</span>
              <span className="hidden text-caption-md text-ink-soft sm:inline">{naira(p.price)}</span>
              <button
                onClick={() => a.toggleCompare(p.id)}
                aria-label={`Remove ${p.title}`}
                className="rounded-pill text-ink-soft transition-colors duration-fast hover:text-ink"
              >
                <Icon name="x" size={13} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-xs">
          <button onClick={a.clearCompare} className="hidden cursor-pointer text-body-sm text-ink-soft underline underline-offset-2 hover:text-ink sm:inline">
            Clear
          </button>
          <Link to="/compare" className="btn-secondary btn-sm">
            <Icon name="scale" size={15} />
            Compare {items.length}
          </Link>
        </div>
      </div>
    </div>
  );
}
