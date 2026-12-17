import {
  MessageCircle, Send, ChevronsRight, Flag, Moon, Sun, Users, User,
  ShieldCheck, EyeOff, Zap, X, Check, CheckCheck, Search, Globe, Clock,
  Volume2, VolumeX, ChevronDown, Reply, Languages, Trash2, Lock, Ban,
  Timer, Mic, Smile, Copy
} from 'lucide-react';

const LUCIDE = {
  chat: MessageCircle, send: Send, next: ChevronsRight, flag: Flag,
  moon: Moon, sun: Sun, users: Users, user: User, shield: ShieldCheck,
  eyeOff: EyeOff, zap: Zap, bolt: Zap, x: X, close: X, check: Check,
  checkCheck: CheckCheck, ticks: CheckCheck, search: Search, globe: Globe,
  clock: Clock, timer: Timer, volume: Volume2, volumeX: VolumeX,
  volumeOff: VolumeX, chevron: ChevronDown, reply: Reply,
  languages: Languages, trash: Trash2, lock: Lock, block: Ban, mic: Mic, smile: Smile, copy: Copy
};

export function Icon({ name, size = 20, className }) {
  const Cmp = LUCIDE[name];
  if (!Cmp) return null;
  return <Cmp className={className} size={size} strokeWidth={2.1} aria-hidden="true" />;
}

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
