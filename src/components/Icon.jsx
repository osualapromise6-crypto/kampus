const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  heart: <path d="M12 20s-7-4.35-7-9.5A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.5C19 15.65 12 20 12 20Z" />,
  scale: <><path d="M12 4v16" /><path d="M5 8h14" /><path d="m5 8-3 6h6Z" /><path d="m19 8-3 6h6Z" /></>,
  map: <><path d="m9 5-6 2v12l6-2 6 2 6-2V5l-6 2Z" /><path d="M9 5v12" /><path d="M15 7v12" /></>,
  pin: <><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  bolt: <path d="M13 3 5 14h6l-1 7 8-11h-6Z" />,
  drop: <path d="M12 3s6 6.2 6 10a6 6 0 0 1-12 0c0-3.8 6-10 6-10Z" />,
  shield: <><path d="M12 3 5 6v6c0 4.4 3 8 7 9 4-1 7-4.6 7-9V6Z" /><path d="m9 12 2 2 4-4" /></>,
  bed: <><path d="M3 8v10" /><path d="M3 12h18v6" /><path d="M21 18v-6a3 3 0 0 0-3-3h-7v3" /><circle cx="7" cy="10" r="2" /></>,
  star: <path d="m12 4 2.35 4.9 5.4.72-3.93 3.76.98 5.32L12 16.2l-4.8 2.5.98-5.32L4.25 9.6l5.4-.71Z" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  x: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  arrowRight: <><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></>,
  bell: <><path d="M18 15V10a6 6 0 1 0-12 0v5l-2 3h16Z" /><path d="M10 21h4" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.2-3.5 4-5 7-5s5.8 1.5 7 5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M8 3v4" /><path d="M16 3v4" /><path d="M3.5 10h17" /></>,
  chat: <path d="M20 15a3 3 0 0 1-3 3H9l-5 3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z" />,
  phone: <path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.2 2 2 0 0 1 6 3Z" />,
  filter: <><path d="M4 6h16" /><path d="M7 12h10" /><path d="M10 18h4" /></>,
  spark: <><path d="M12 3v5" /><path d="M12 16v5" /><path d="M3 12h5" /><path d="M16 12h5" /><path d="m6 6 3 3" /><path d="m15 15 3 3" /><path d="m18 6-3 3" /><path d="m9 15-3 3" /></>,
  flag: <><path d="M6 21V4" /><path d="M6 5h11l-2 3.5L17 12H6Z" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  home: <><path d="m4 11 8-6 8 6v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M10 21v-6h4v6" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
  chart: <><path d="M4 20V9" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19c1-3 3.4-4.4 6-4.4S14 16 15 19" /><path d="M16 5.2A3.2 3.2 0 0 1 16 11" /><path d="M18 14.8c2 .7 3.3 2.1 3.9 4.2" /></>,
  building: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h2" /><path d="M13 7h2" /><path d="M9 11h2" /><path d="M13 11h2" /><path d="M9 15h6v6H9Z" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  logout: <><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 8 6 12l4 4" /><path d="M6 12h10" /></>,
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.5" /></>,
  wifi: <><path d="M5 12.5a10 10 0 0 1 14 0" /><path d="M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19" r="1" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3" /><path d="M12 19v3" /><path d="M2 12h3" /><path d="M19 12h3" /><path d="m5 5 2 2" /><path d="m17 17 2 2" /><path d="m19 5-2 2" /><path d="m7 17-2 2" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  walk: <><circle cx="13" cy="4.5" r="1.8" /><path d="m10 21 2.5-6-2-2 1-4.5 3 2 2.5 1" /><path d="m9 12 1.5-3.5" /><path d="m14.5 15 1.5 6" /></>,
  car: <><path d="M5 16h14" /><path d="m6 16-1.2-4.5L6.5 7h11l1.7 4.5L18 16" /><circle cx="8" cy="17.5" r="1.5" /><circle cx="16" cy="17.5" r="1.5" /></>,
  trash: <><path d="M5 7h14" /><path d="M10 4h4" /><path d="M7 7v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16Z" /><path d="m14.5 5.5 4 4" /></>,
  inbox: <><path d="M4 13h4l1.5 3h5L16 13h4" /><path d="M4 13 6 5h12l2 8v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /></>,
  sliders: <><path d="M5 20V14" /><path d="M5 10V4" /><path d="M12 20v-9" /><path d="M12 7V4" /><path d="M19 20v-5" /><path d="M19 11V4" /><path d="M2.5 14h5" /><path d="M9.5 7h5" /><path d="M16.5 15h5" /></>,
  list: <><path d="M8 6h12" /><path d="M8 12h12" /><path d="M8 18h12" /><path d="M4 6h.01" /><path d="M4 12h.01" /><path d="M4 18h.01" /></>,
};

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.75, fill = false }) {
  const d = paths[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {d}
    </svg>
  );
}
