import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { parseQuery } from '../lib/search';
import { cn } from '../lib/cn';

const EXAMPLES = [
  'Self-contained under ₦500k near OAU with water and good security',
  'Shared apartment in Akoka, 2 bedrooms, furnished',
  '2 bedroom apartment at UI between 600k and 1.2m',
  'Cheap hostel within 2km of ABU with light',
];

export default function SmartSearch({ size = 'lg', className, onParsed }) {
  const [text, setText] = useState('');
  const [chips, setChips] = useState([]);
  const [focus, setFocus] = useState(false);
  const nav = useNavigate();

  const preview = (v) => {
    setText(v);
    if (v.trim().length > 4) setChips(parseQuery(v).chips);
    else setChips([]);
  };

  const go = (e) => {
    e?.preventDefault();
    const q = text.trim();
    if (!q) return nav('/search');
    const { filters } = parseQuery(q);
    if (onParsed) return onParsed(filters, q);
    const params = new URLSearchParams();
    params.set('nl', q);
    params.set('uni', filters.uniId);
    nav(`/search?${params}`);
  };

  return (
    <div className={className}>
      <form onSubmit={go} className="relative">
        <div
          className={cn(
            'flex items-center gap-xs rounded-pill bg-paper pl-lg pr-xxs transition-shadow duration-fast',
            focus ? 'border border-accent-lavender shadow-card' : 'border border-transparent shadow-soft-lift',
            size === 'lg' ? 'py-xxs' : 'py-[2px]'
          )}
        >
          <Icon name="spark" size={size === 'lg' ? 20 : 17} className="shrink-0 text-accent-lavender" />
          <input
            value={text}
            onChange={(e) => preview(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            placeholder="Try: self-contained under ₦500k near OAU with water"
            aria-label="Describe the place you want"
            className={cn(
              'min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-soft',
              size === 'lg' ? 'py-sm text-body-lg' : 'py-xs text-body-md'
            )}
          />
          <button
            type="submit"
            aria-label="Search"
            className={cn(
              'flex shrink-0 cursor-pointer items-center justify-center rounded-pill bg-ink text-on-ink transition-colors duration-fast hover:bg-accent-forest',
              size === 'lg' ? 'h-[48px] w-[48px]' : 'h-[40px] w-[40px]'
            )}
          >
            <Icon name="arrowRight" size={size === 'lg' ? 20 : 17} />
          </button>
        </div>
      </form>

      {chips.length > 0 && (
        <div className="mt-sm flex flex-wrap items-center gap-xxs animate-fade-up">
          <span className="text-caption-md uppercase text-ink-soft">Reading as</span>
          {chips.map((c) => (
            <span key={c} className="rounded-pill bg-ink px-xs py-[3px] text-caption-md text-on-ink">
              {c}
            </span>
          ))}
        </div>
      )}

      {chips.length === 0 && (
        <div className="mt-sm flex flex-wrap gap-xxs">
          {EXAMPLES.slice(0, size === 'lg' ? 3 : 2).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => preview(ex)}
              className="cursor-pointer rounded-pill border border-hairline-strong bg-paper/70 px-sm py-[5px] text-caption-md text-ink-soft transition-colors duration-fast hover:border-ink hover:text-ink"
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
