import { cn } from '../lib/cn';

/** Simple inline SVG bar chart — no chart library, works offline. */
export function BarChart({ data, height = 180, tone = 'ink', valueFormat = (v) => v }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const colors = { ink: '#141414', primary: '#FFDD00', lavender: '#7C5CFC', forest: '#1B4332' };
  return (
    <div>
      <div className="flex items-end gap-xs" style={{ height }}>
        {data.map((d) => (
          <div key={d.label} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-xs">
            <span className="max-w-full truncate text-caption-md font-medium opacity-0 transition-opacity duration-fast group-hover:opacity-100">
              {valueFormat(d.value)}
            </span>
            <div
              className="w-full rounded-t-sm transition-[height] duration-slow"
              style={{
                height: `${Math.max(3, (d.value / max) * (height - 28))}px`,
                backgroundColor: colors[tone],
              }}
              title={`${d.label}: ${valueFormat(d.value)}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-xs flex gap-xs">
        {data.map((d) => (
          <span key={d.label} className="min-w-0 flex-1 truncate text-center text-caption-md text-ink-soft">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Sparkline-style area line chart. */
export function LineChart({ data, height = 160, tone = 'lavender' }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const span = max - min || 1;
  const W = 100;
  const pts = data.map((d, i) => {
    const x = (i / Math.max(1, data.length - 1)) * W;
    const y = 100 - ((d.value - min) / span) * 88 - 6;
    return [x, y];
  });
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
  const area = `${line} L${W},100 L0,100 Z`;
  const colors = { ink: '#141414', primary: '#FFDD00', lavender: '#7C5CFC', forest: '#1B4332' };

  return (
    <div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height }} className="w-full">
        <defs>
          <linearGradient id={`grad-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors[tone]} stopOpacity="0.28" />
            <stop offset="100%" stopColor={colors[tone]} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[25, 50, 75].map((y) => (
          <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#EFEDE8" strokeWidth="0.4" />
        ))}
        <path d={area} fill={`url(#grad-${tone})`} />
        <path d={line} fill="none" stroke={colors[tone]} strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r="1.1" fill={colors[tone]} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="mt-xs flex justify-between">
        {data.map((d) => (
          <span key={d.label} className="text-caption-md text-ink-soft">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/** Horizontal ranked bars — for "most searched locations". */
export function RankBars({ data, tone = 'ink', valueFormat = (v) => v, className }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const colors = { ink: 'bg-ink', primary: 'bg-primary', lavender: 'bg-accent-lavender', forest: 'bg-accent-forest' };
  return (
    <ul className={cn('space-y-sm', className)}>
      {data.map((d, i) => (
        <li key={d.label}>
          <div className="mb-xxs flex items-center justify-between text-body-sm">
            <span className="flex items-center gap-xs">
              <span className="w-[16px] text-caption-md text-ink-soft">{i + 1}</span>
              {d.label}
            </span>
            <span className="font-medium">{valueFormat(d.value)}</span>
          </div>
          <div className="h-[8px] w-full overflow-hidden rounded-pill bg-hairline">
            <div
              className={cn('h-full rounded-pill transition-[width] duration-slow', colors[tone])}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
