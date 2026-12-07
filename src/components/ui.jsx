import { cn } from '../lib/cn';
import Icon from './Icon';

export function Badge({ children, tone = 'ink', className, icon }) {
  const tones = {
    ink: 'bg-ink text-on-ink shadow-card',
    quiet: 'border border-hairline-strong bg-paper text-ink',
    primary: 'bg-primary text-ink shadow-card',
    forest: 'bg-accent-forest text-on-ink shadow-card',
    lavender: 'bg-accent-lavender text-on-ink shadow-card',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-xxs rounded-pill px-sm py-xxs text-button-sm uppercase',
        tones[tone],
        className
      )}
    >
      {icon && <Icon name={icon} size={12} strokeWidth={2.4} />}
      {children}
    </span>
  );
}

export function VerifiedBadge({ className }) {
  return (
    <Badge tone="forest" icon="check" className={className}>
      Verified
    </Badge>
  );
}

export function Stars({ value = 0, size = 14, className }) {
  return (
    <span className={cn('inline-flex items-center gap-[2px]', className)} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon
          key={i}
          name="star"
          size={size}
          fill={i <= Math.round(value)}
          strokeWidth={1.4}
          className={i <= Math.round(value) ? 'text-ink' : 'text-hairline-strong'}
        />
      ))}
    </span>
  );
}

export function Toggle({ checked, onChange, label, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-xs">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-[24px] w-[42px] shrink-0 rounded-pill transition-colors duration-fast',
          checked ? 'bg-ink' : 'bg-hairline-strong'
        )}
      >
        <span
          className={cn(
            'absolute top-[3px] h-[18px] w-[18px] rounded-pill bg-paper transition-[left] duration-fast',
            checked ? 'left-[21px]' : 'left-[3px]'
          )}
        />
      </button>
      {label && <span className="text-body-sm">{label}</span>}
    </label>
  );
}

export function Field({ label, hint, children, className }) {
  return (
    <div className={className}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <p className="mt-xxs text-caption-md text-ink-soft">{hint}</p>}
    </div>
  );
}

export function Select({ value, onChange, options, className, ...rest }) {
  return (
    <div className={cn('relative', className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field w-full cursor-pointer appearance-none pr-xl"
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevronDown"
        size={16}
        className="pointer-events-none absolute right-md top-1/2 -translate-y-1/2 text-ink-soft"
      />
    </div>
  );
}

export function Chip({ on, children, onClick, icon }) {
  return (
    <button type="button" onClick={onClick} className={cn('chip', on && 'chip-on')}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}

export function Empty({ icon = 'search', title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-hairline-strong bg-paper px-lg py-xxl text-center">
      <span className="mb-md flex h-[56px] w-[56px] items-center justify-center rounded-pill bg-cloud text-ink">
        <Icon name={icon} size={26} />
      </span>
      <h3 className="text-display-sm">{title}</h3>
      {body && <p className="mt-xs max-w-prose text-body-md text-ink-soft">{body}</p>}
      {action && <div className="mt-lg">{action}</div>}
    </div>
  );
}

export function StatTile({ label, value, delta, icon, tone = 'paper' }) {
  const tones = {
    paper: 'bg-paper',
    cloud: 'bg-cloud',
    lavender: 'bg-accent-lavender-soft',
  };
  return (
    <div className={cn('rounded-md p-md shadow-card', tones[tone])}>
      <div className="flex items-start justify-between gap-xs">
        <span className="text-button-sm uppercase text-ink-soft">{label}</span>
        {icon && <Icon name={icon} size={16} className="text-ink-soft" />}
      </div>
      <p className="mt-xs font-display text-[1.75rem] leading-none">{value}</p>
      {delta && <p className="mt-xxs text-caption-md text-ink-soft">{delta}</p>}
    </div>
  );
}

export function SectionHead({ eyebrow, title, sub, action, className }) {
  return (
    <div className={cn('mb-xl flex flex-wrap items-end justify-between gap-md', className)}>
      <div className="max-w-prose">
        {eyebrow && <p className="mb-xs text-button-sm uppercase text-ink-soft">{eyebrow}</p>}
        <h2 className="text-display-sm">{title}</h2>
        {sub && <p className="mt-xs text-body-md text-ink-soft">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Progress({ value, max = 100, tone = 'ink' }) {
  const pct = Math.min(100, (value / max) * 100);
  const tones = { ink: 'bg-ink', primary: 'bg-primary', lavender: 'bg-accent-lavender', forest: 'bg-accent-forest' };
  return (
    <div className="h-[6px] w-full overflow-hidden rounded-pill bg-hairline">
      <div className={cn('h-full rounded-pill transition-[width] duration-slow', tones[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Avatar({ name, size = 40, tone = 'cloud' }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const tones = { cloud: 'bg-cloud text-ink', lavender: 'bg-accent-lavender-soft text-ink', ink: 'bg-ink text-on-ink' };
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-pill font-semibold', tones[tone])}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials}
    </span>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-hairline', className)} />;
}
