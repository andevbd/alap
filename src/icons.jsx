// Inline SVG icons (Lucide-style line icons) + hand-drawn reaction faces.
// No emoji anywhere in the UI.
const PATHS = {
  chat: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'],
  send: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
  next: ['m6 17 5-5-5-5', 'm13 17 5-5-5-5'],
  flag: ['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'],
  moon: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  sun: ['M12 2v8', 'm4.93 10.93 1.41 1.41', 'M2 18h2', 'M20 18h2',
        'M19.07 10.93l-1.41 1.41', 'M22 22H2', 'm8 6 4-4 4 4', 'M16 18a4 4 0 0 0-8 0'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
          'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  shield: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
           'm9 12 2 2 4-4'],
  eyeOff: ['M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49',
           'M14.084 14.158a3 3 0 0 1-4.242-4.242',
           'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143',
           'm2 2 20 20'],
  zap: ['M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  check: ['M20 6 9 17l-5-5'],
  checkCheck: ['M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16'],
  search: ['m21 21-4.34-4.34', 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z'],
  globe: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M2 12h20',
          'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 6v6l4 2'],
  volume: ['M11 5 6 9H2v6h4l5 4z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  volumeX: ['M11 5 6 9H2v6h4l5 4z', 'm22 9-6 6', 'm16 9 6 6'],
  chevron: ['m6 9 6 6 6-6'],
  reply: ['m9 17-5-5 5-5', 'M20 18v-2a4 4 0 0 0-4-4H4'],
  trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', 'M10 11v6', 'M14 11v6'],
  lock: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],
  block: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'm4.9 4.9 14.2 14.2'],
  timer: ['M10 2h4', 'M12 14v-4', 'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z'],
  bolt: ['M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'],
  ticks: ['M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  volumeOff: ['M11 5 6 9H2v6h4l5 4z', 'm22 9-6 6', 'm16 9 6 6'],
  languages: ['m5 8 6 6', 'm4 14 6-6 2-3', 'M2 5h12', 'M7 2h1',
              'm22 22-5-10-5 10', 'M14 18h6']
};

export function Icon({ name, size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(PATHS[name] || []).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

// Hand-drawn reaction faces — custom SVG, not emoji.
export function ReactionIcon({ name, size = 26 }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', 'aria-hidden': true };
  switch (name) {
    case 'heart':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="rk-heart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff6b81" /><stop offset="1" stopColor="#e8263d" />
            </linearGradient>
          </defs>
          <path fill="url(#rk-heart)" d="M24 42S6 30.6 6 17.9C6 11.6 10.7 7 16.4 7c3.4 0 6.2 1.7 7.6 4.2C25.4 8.7 28.2 7 31.6 7 37.3 7 42 11.6 42 17.9 42 30.6 24 42 24 42Z" />
          <ellipse cx="16" cy="15" rx="4.4" ry="2.8" fill="#fff" opacity=".45" transform="rotate(-24 16 15)" />
        </svg>
      );
    case 'like':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#2f7df6" />
          <path fill="#fff" d="M15 36V22.5c0-.8.7-1.5 1.5-1.5H20l2.2-7.6c.2-.8 1-1.4 1.9-1.4 1.1 0 2 .9 2 2v4.5h7.1c1 0 1.8.9 1.6 1.9l-1.3 8.4c-.2 1.1-1.1 1.9-2.2 1.9H20v5.3H15Z" transform="translate(-1.5 2)" />
          <rect x="10.5" y="21" width="4.6" height="15" rx="1.6" fill="#dbeafe" />
        </svg>
      );
    case 'laugh':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#ffc93c" />
          <path d="M11 19c1.8-2.6 5-2.6 6.8 0M30.2 19c1.8-2.6 5-2.6 6.8 0" stroke="#7a4b00" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path fill="#7a4b00" d="M12 26c1.2 7.4 6 11 12 11s10.8-3.6 12-11H12Z" />
          <path fill="#ff7b7b" d="M17.5 33.4c2-1.7 4.2-2.5 6.5-2.5s4.5.8 6.5 2.5c-1.8 2.2-4 3.4-6.5 3.4s-4.7-1.2-6.5-3.4Z" />
          <path fill="#fff" d="M13.4 26h21.2c-.2 1.6-.7 3-1.4 4.2H14.8c-.7-1.2-1.2-2.6-1.4-4.2Z" />
        </svg>
      );
    case 'wow':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#ffd23c" />
          <path d="M12 15.5c1.6-1.8 4-2.2 6-1M30 14.5c2-1.2 4.4-.8 6 1" stroke="#7a4b00" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="16.5" cy="21" r="2.6" fill="#5c3a00" />
          <circle cx="31.5" cy="21" r="2.6" fill="#5c3a00" />
          <ellipse cx="24" cy="33" rx="5" ry="6.4" fill="#7a4b00" />
          <ellipse cx="24" cy="36.4" rx="3" ry="2.6" fill="#ff7b7b" />
        </svg>
      );
    case 'sad':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#ffcf4d" />
          <path d="M11.5 16.5c2-1.6 4.6-1.8 6.8-.6M29.7 15.9c2.2-1.2 4.8-1 6.8.6" stroke="#7a4b00" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="16.5" cy="22" r="2.4" fill="#5c3a00" />
          <circle cx="31.5" cy="22" r="2.4" fill="#5c3a00" />
          <path d="M16 36c2.2-3 5-4.4 8-4.4s5.8 1.4 8 4.4" stroke="#7a4b00" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path fill="#4db2ff" d="M38.5 24c1.8 2.4 2.7 4.2 2.7 5.8a2.8 2.8 0 1 1-5.5 0c0-1.6.9-3.4 2.8-5.8Z" />
        </svg>
      );
    case 'angry':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#ff8a3c" />
          <path d="M10.5 14.5 19 19M37.5 14.5 29 19" stroke="#7a2d00" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="23" r="2.4" fill="#5c2100" />
          <circle cx="32" cy="23" r="2.4" fill="#5c2100" />
          <path d="M16.5 35.5c2.2-2.4 4.8-3.5 7.5-3.5s5.3 1.1 7.5 3.5" stroke="#7a2d00" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <circle cx="11" cy="29" r="3.4" fill="#ff5f45" opacity=".65" />
          <circle cx="37" cy="29" r="3.4" fill="#ff5f45" opacity=".65" />
        </svg>
      );
    default:
      return null;
  }
}

export const REACTIONS = ['heart', 'laugh', 'wow', 'sad', 'angry', 'like'];
