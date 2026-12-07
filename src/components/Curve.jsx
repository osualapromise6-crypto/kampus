import { cn } from '../lib/cn';

const FILL = {
  canvas: '#FBFAF7',
  paper: '#FFFFFF',
  cloud: '#FEF9E7',
  ink: '#141414',
  lavender: '#EFEBFF',
};

/**
 * Large swooping divider between sections. `flip` points the curve upward.
 * Rendered as inline SVG so it survives the sandboxed preview.
 */
export default function Curve({ from = 'canvas', flip = false, className, height = 110 }) {
  return (
    <div className={cn('pointer-events-none w-full overflow-hidden leading-[0]', className)} aria-hidden="true">
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block w-full"
        style={{ height, transform: flip ? 'rotate(180deg)' : undefined }}
      >
        <path d="M0,0 C240,110 480,120 720,96 C960,72 1200,16 1440,0 L1440,120 L0,120 Z" fill={FILL[from]} />
      </svg>
    </div>
  );
}

/** Decorative blob used behind hero content. */
export function Blob({ className, color = '#FFDD00', opacity = 1 }) {
  return (
    <svg
      viewBox="0 0 200 200"
      /* max-w-none + absolute keeps it decorative; it must never widen the page */
      className={cn('pointer-events-none absolute max-w-none', className)}
      aria-hidden="true"
    >
      <path
        fill={color}
        opacity={opacity}
        d="M42.7,-62.9C55.9,-54.6,67.2,-43.2,72.8,-29.4C78.4,-15.6,78.3,0.6,73.5,15.1C68.7,29.6,59.2,42.4,47,52.6C34.8,62.8,19.9,70.4,3.4,73.2C-13.1,76,-31.2,74,-45.6,65.4C-60,56.8,-70.7,41.6,-75.6,25C-80.5,8.4,-79.6,-9.6,-72.9,-24.7C-66.2,-39.8,-53.7,-52,-39.7,-60.1C-25.7,-68.2,-10.2,-72.2,3.2,-76.6C16.6,-81,29.5,-71.2,42.7,-62.9Z"
        transform="translate(100 100)"
      />
    </svg>
  );
}
