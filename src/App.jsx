import { useEffect, useRef, useState } from 'react';
import { Icon, ReactionIcon, REACTIONS } from './icons.jsx';
import { COUNTRIES, flagUrl, countryName } from './countries.js';
import { sounds, isMuted, setMuted } from './sounds.js';

const userId =
  sessionStorage.getItem('alap-uid') ||
  (() => {
    const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem('alap-uid', id);
    return id;
  })();

async function api(action, extra = {}) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, userId, ...extra })
  });
  return res.json();
}

function Dropdown({ value, options, onChange, searchable, renderIcon }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef(null);
  const selected = options.find((o) => o.value === value) || options[0];
  const list = options.filter((o) =>
    o.label.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button type="button" className="dropdown-btn"
        onClick={() => { sounds.click(); setOpen(!open); }}>
        {renderIcon?.(selected)}
        <span className="dropdown-label">{selected.label}</span>
        <Icon name="chevron" size={17} className={open ? 'chev open' : 'chev'} />
      </button>
      {open && (
        <div className="dropdown-menu">
          {searchable && (
            <div className="dropdown-search">
              <Icon name="search" size={16} />
              <input autoFocus value={q} placeholder="Search country"
                onChange={(e) => setQ(e.target.value)} />
            </div>
          )}
          <div className="dropdown-list">
            {list.map((o) => (
              <button key={o.value} type="button"
                className={'dropdown-item' + (o.value === value ? ' active' : '')}
                onClick={() => { onChange(o.value); setOpen(false); setQ(''); sounds.click(); }}>
                {renderIcon?.(o)}
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" size={16} className="item-check" />}
              </button>
            ))}
            {!list.length && <div className="dropdown-empty">No country found</div>}
          </div>
        </div>
      )}
    </div>
  );
}

const flagImg = (o) => o.flag
  ? <img className="flag" src={o.flag} alt="" loading="lazy" />
  : <span className="flag flag-world"><Icon name="globe" size={17} /></span>;

const FEATURES = [
  ['shield', 'Truly anonymous', 'No account, no name, no profile. You are just a stranger — exactly how it should be.'],
  ['trash', 'Deleted when you leave', 'Every message is erased the moment the chat ends. Nothing is kept, nothing can leak.'],
  ['globe', 'Any country you like', 'Chat with the whole world, or pick one country and meet people only from there.'],
  ['timer', '15 minutes, then gone', 'Each chat lasts at most 15 minutes. Short, honest, and impossible to get stuck in.'],
  ['block', 'Numbers & links blocked', 'Phone numbers and links are stopped automatically, so nobody can drag you off-site.'],
  ['bolt', 'Instant matching', 'One tap and you are talking. No sign-up wall, no waiting room, no nonsense.']
];

const STEPS = [
  ['1', 'Pick your country', 'Tell Alap where you are and who you want to meet — worldwide or one country.'],
  ['2', 'Tap Start chatting', 'You are matched with a random stranger in seconds. Say hello.'],
  ['3', 'Leave no trace', 'Press Next or let the 15 minutes run out. The whole conversation disappears.']
];

const FAQS = [
  ['Do I need an account?', 'No. There is no sign-up, no email, no password. Open Alap, tap Start, and you are chatting.'],
  ['Are my chats saved?', 'No. Messages exist only while the chat is alive and are deleted as soon as it ends — by Next, report, leaving, or the 15-minute limit.'],
  ['Why only 15 minutes?', 'A short limit keeps chats fresh and safe. If the conversation is great, start a new one and hope fate matches you again.'],
  ['Can I choose who I talk to?', 'You choose the country, fate chooses the person. Pick worldwide for anyone on Earth, or one country to meet people from there.'],
  ['What if someone is rude?', 'Tap Report. The chat ends instantly, the messages are deleted, and you are matched with someone new.']
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('alap-theme') || 'light');
  const [muted, setMutedState] = useState(isMuted());
  const [screen, setScreen] = useState('home'); // home | waiting | chat | ended
  const [country, setCountry] = useState(() => localStorage.getItem('alap-country') || 'BD');
  const [pref, setPref] = useState(() => localStorage.getItem('alap-pref') || 'world');
  const [partnerCountry, setPartnerCountry] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [partnerSeen, setPartnerSeen] = useState(0);
  const [expiresAt, setExpiresAt] = useState(0);
  const [left, setLeft] = useState(0);
  const [endReason, setEndReason] = useState('');
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [reactFor, setReactFor] = useState(null);
  const [notice, setNotice] = useState('');
  const scrollRef = useRef(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const typingTimer = useRef(null);
  const seenSentRef = useRef(0);
  const typingSentRef = useRef(0);

  useEffect(() => { const id = setTimeout(() => setLoading(false), 1400); return () => clearTimeout(id); }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('alap-theme', theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem('alap-country', country); }, [country]);
  useEffect(() => { localStorage.setItem('alap-pref', pref); }, [pref]);

  useEffect(() => {
    if (screen !== 'waiting' && screen !== 'chat') return;
    let alive = true;
    const poll = async () => {
      try {
        const r = await api('poll');
        if (!alive) return;
        if (r.status === 'matched') {
          if (screenRef.current !== 'chat') sounds.match();
          setScreen('chat');
          setPartnerCountry(r.partnerCountry);
          setExpiresAt(r.expiresAt);
          setTyping(!!r.partnerTyping);
          setPartnerSeen(r.partnerSeenUpTo || 0);
          setMessages((prev) => {
            const serverIds = new Set(r.messages.map((m) => m.id));
            const serverTags = new Set(r.messages.map((m) => m.tag).filter(Boolean));
            const pending = prev.filter((m) => m.pending && !serverTags.has(m.tag) && !serverIds.has(m.id));
            const merged = [...r.messages, ...pending];
            const last = r.messages.filter((m) => m.from !== userId).pop();
            if (last && !prev.some((m) => m.id === last.id)) sounds.receive();
            return merged;
          });
          const lastIn = r.messages.filter((m) => m.from !== userId).pop();
          // Only report seen when it actually changed — sending it on every
          // poll would double the request count against the free limit.
          if (lastIn && lastIn.ts > seenSentRef.current) {
            seenSentRef.current = lastIn.ts;
            api('seen', { upTo: lastIn.ts }).catch(() => {});
          }
        } else if (r.status === 'ended') {
          sounds.end();
          setEndReason(r.reason || 'left');
          setScreen('ended');
          setMessages([]);
        } else if (r.status === 'waiting') {
          setScreen('waiting');
        }
      } catch { /* retry next tick */ }
    };
    poll();
    const id = setInterval(poll, 900);
    return () => { alive = false; clearInterval(id); };
  }, [screen === 'waiting' || screen === 'chat']);

  useEffect(() => {
    if (screen !== 'chat' || !expiresAt) return;
    const tick = () => setLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [screen, expiresAt]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, screen]);

  const start = async () => {
    sounds.click();
    setMessages([]); setNotice(''); setReplyTo(null); setReactFor(null);
    setScreen('waiting');
    try {
      const r = await api('find', { country, pref });
      if (r.status === 'matched') {
        sounds.match();
        setPartnerCountry(r.partnerCountry);
        setExpiresAt(r.expiresAt);
        setMessages(r.messages || []);
        setScreen('chat');
      }
    } catch { setNotice('Connection problem. Please try again.'); setScreen('home'); }
  };

  const next = async (action = 'next') => {
    sounds.click();
    setMessages([]); setReplyTo(null); setReactFor(null); setTyping(false);
    setScreen('waiting');
    try {
      const r = await api(action, { country, pref });
      if (r.status === 'matched') {
        sounds.match();
        setPartnerCountry(r.partnerCountry);
        setExpiresAt(r.expiresAt);
        setMessages(r.messages || []);
        setScreen('chat');
      }
    } catch { setScreen('home'); }
  };

  const leave = async () => {
    sounds.click();
    api('leave').catch(() => {});
    setMessages([]);
    setScreen('home');
  };

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    const tag = Math.random().toString(36).slice(2, 10);
    const optimistic = {
      id: 'tmp-' + tag, from: userId, text, tag, ts: Date.now(),
      replyTo: replyTo ? replyTo.text.slice(0, 200) : null,
      reaction: null, pending: true
    };
    setMessages((m) => [...m, optimistic]);
    setDraft(''); setReplyTo(null); setReactFor(null);
    sounds.send();
    try {
      const r = await api('send', { text, tag, replyTo: optimistic.replyTo });
      if (r.error === 'blocked') {
        setMessages((m) => m.filter((x) => x.id !== optimistic.id));
        setNotice('Phone numbers and links are not allowed on Alap.');
        setTimeout(() => setNotice(''), 3500);
      } else if (r.msg) {
        setMessages((m) => m.map((x) => (x.id === optimistic.id ? r.msg : x)));
      }
    } catch {
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
    }
  };

  const onDraft = (v) => {
    setDraft(v);
    // Throttle: one typing request per 2s, not one per keystroke.
    if (Date.now() - typingSentRef.current > 2000) {
      typingSentRef.current = Date.now();
      api('typing', { on: true }).catch(() => {});
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      typingSentRef.current = 0;
      api('typing', { on: false }).catch(() => {});
    }, 2500);
  };

  const react = async (msg, reaction) => {
    sounds.react();
    setReactFor(null);
    setMessages((m) => m.map((x) => x.id === msg.id
      ? { ...x, reaction: x.reaction === reaction ? null : reaction } : x));
    api('react', { msgId: msg.id, reaction }).catch(() => {});
  };

  const mmss = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  const countryOptions = COUNTRIES.map((c) => ({ value: c.code, label: c.name, flag: flagUrl(c.code) }));
  const prefOptions = [
    { value: 'world', label: 'Worldwide', flag: null },
    ...countryOptions
  ];

  if (loading) {
    return (
      <div className="preloader">
        <img src="/logo.svg" alt="Alap" className="preloader-logo" />
        <div className="preloader-name">
          {'Alap'.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>{ch}</span>
          ))}
        </div>
        <div className="preloader-bar"><span /></div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="bg-blobs" aria-hidden="true"><span /><span /><span /></div>

      <header className="header">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); if (screen === 'chat' || screen === 'waiting') leave(); else setScreen('home'); }}>
          <img src="/logo.svg" alt="" />
          <span>Alap</span>
        </a>
        <nav className="nav">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="header-actions">
          <button className="icon-btn" aria-label="Sound"
            onClick={() => { const m = !muted; setMuted(m); setMutedState(m); if (!m) sounds.click(); }}>
            <Icon name={muted ? 'volumeOff' : 'volume'} size={19} />
          </button>
          <button className="icon-btn" aria-label="Theme"
            onClick={() => { sounds.click(); setTheme(theme === 'light' ? 'dark' : 'light'); }}>
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={19} />
          </button>
        </div>
      </header>

      {screen === 'home' && (
        <main className="home">
          <section className="hero">
            <div className="hero-copy">
              <span className="badge"><Icon name="shield" size={15} /> 100% anonymous · No sign-up</span>
              <h1>Talk to a stranger.<br /><em>Leave no trace.</em></h1>
              <p className="hero-sub">
                Alap matches you with a random person anywhere on Earth for a
                15-minute conversation. No account, no history — when the chat
                ends, every word disappears with it.
              </p>

              <div className="start-card">
                <div className="field">
                  <label>I am from</label>
                  <Dropdown value={country} options={countryOptions} searchable
                    onChange={setCountry} renderIcon={flagImg} />
                </div>
                <div className="field">
                  <label>I want to talk to</label>
                  <Dropdown value={pref} options={prefOptions} searchable
                    onChange={setPref} renderIcon={flagImg} />
                </div>
                <button className="start-btn" onClick={start}>
                  <Icon name="chat" size={20} /> Start chatting
                </button>
                {notice && <div className="notice">{notice}</div>}
                <div className="start-note">
                  <Icon name="lock" size={14} /> Free forever · Messages auto-delete · 18+ only
                </div>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="phone">
                <div className="phone-head">
                  <span className="avatar"><Icon name="user" size={18} /></span>
                  <div>
                    <strong>Stranger</strong>
                    <small>Somewhere on Earth</small>
                  </div>
                  <span className="phone-timer">14:32</span>
                </div>
                <div className="phone-body">
                  <div className="bubble in">Hey! Where are you chatting from? 👋</div>
                  <div className="bubble out">Guess! Hint: it is raining here ☔</div>
                  <div className="bubble in">Dhaka? It always rains in my imagination of Dhaka 😄</div>
                  <div className="bubble out">Close enough. Your turn — tell me something nobody knows about you.</div>
                  <div className="bubble in typing-bubble"><span /><span /><span /></div>
                </div>
                <div className="phone-foot">
                  <span className="phone-input">Type a message…</span>
                  <span className="phone-send"><Icon name="send" size={16} /></span>
                </div>
              </div>
              <div className="float-chip chip-a"><Icon name="trash" size={16} /> Auto-deleted</div>
              <div className="float-chip chip-b"><Icon name="globe" size={16} /> Worldwide</div>
              <div className="float-chip chip-c"><Icon name="timer" size={16} /> 15 min max</div>
            </div>
          </section>

          <section className="section" id="features">
            <h2>Why people choose Alap</h2>
            <p className="section-sub">Built to be safer, faster and more honest than the old stranger-chat sites.</p>
            <div className="feature-grid">
              {FEATURES.map(([icon, title, text]) => (
                <article className="feature-card" key={title}>
                  <span className="feature-icon"><Icon name={icon} size={22} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="section" id="how">
            <h2>How it works</h2>
            <p className="section-sub">Three taps between you and a conversation you will never forget — and never find again.</p>
            <div className="steps">
              {STEPS.map(([n, title, text]) => (
                <article className="step-card" key={n}>
                  <span className="step-num">{n}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <button className="start-btn start-btn-center" onClick={start}>
              <Icon name="chat" size={20} /> Start chatting now
            </button>
          </section>

          <section className="section" id="faq">
            <h2>Questions, answered</h2>
            <div className="faq-list">
              {FAQS.map(([q, a]) => (
                <details className="faq" key={q}>
                  <summary>{q}<Icon name="chevron" size={18} /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>

          <footer className="footer">
            <img src="/logo.svg" alt="" />
            <div>
              <strong>Alap</strong>
              <span>Anonymous stranger chat · Messages are never stored</span>
            </div>
            <span className="footer-credit">Made by AN DEV BD</span>
          </footer>
        </main>
      )}

      {screen === 'waiting' && (
        <main className="waiting">
          <div className="radar">
            <span className="radar-ring" /><span className="radar-ring r2" /><span className="radar-ring r3" />
            <img src="/logo.svg" alt="" />
          </div>
          <h2>Finding your stranger…</h2>
          <p>
            {pref === 'world'
              ? 'Looking anywhere on Earth. This usually takes a few seconds.'
              : `Looking for someone from ${countryName(pref)}. Hang tight.`}
          </p>
          <button className="ghost-btn" onClick={leave}>Cancel</button>
        </main>
      )}

      {(screen === 'chat' || screen === 'ended') && (
        <main className="chat-screen">
          <div className="chat-bar">
            <span className="avatar"><Icon name="user" size={18} /></span>
            <div className="chat-bar-info">
              <strong>Stranger</strong>
              <span>
                {partnerCountry && <img className="flag" src={flagUrl(partnerCountry)} alt="" />}
                {partnerCountry ? countryName(partnerCountry) : ''}
              </span>
            </div>
            {screen === 'chat' && (
              <span className={'chat-timer' + (left <= 60 ? ' danger' : '')}>
                <Icon name="timer" size={15} /> {mmss}
              </span>
            )}
            <button className="bar-btn" onClick={() => next('report')} title="Report">
              <Icon name="flag" size={17} /><span>Report</span>
            </button>
            <button className="bar-btn next-btn" onClick={() => next('next')}>
              <Icon name="next" size={17} /><span>Next</span>
            </button>
          </div>

          <div className="messages" ref={scrollRef}>
            <div className="system-note">
              <Icon name="shield" size={14} />
              You are chatting with a stranger. This chat deletes itself when it ends.
            </div>
            {messages.map((m) => {
              const mine = m.from === userId;
              return (
                <div key={m.id} className={'msg-row' + (mine ? ' mine' : '')}>
                  <div className="msg-wrap">
                    <div className={'msg' + (mine ? ' mine' : '')}
                      onClick={() => !m.pending && setReactFor(reactFor === m.id ? null : m.id)}>
                      {m.replyTo && <div className="msg-quote">{m.replyTo}</div>}
                      <span>{m.text}</span>
                      {m.reaction && (
                        <span className="msg-reaction"><ReactionIcon name={m.reaction} size={17} /></span>
                      )}
                    </div>
                    <div className="msg-meta">
                      {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {mine && (
                        <span className={'ticks' + (partnerSeen >= m.ts ? ' seen' : '')}>
                          <Icon name="ticks" size={15} />
                        </span>
                      )}
                    </div>
                    {reactFor === m.id && (
                      <div className="react-bar">
                        {REACTIONS.map((r) => (
                          <button key={r} onClick={() => react(m, r)} aria-label={r}>
                            <ReactionIcon name={r} size={26} />
                          </button>
                        ))}
                        <button className="react-reply"
                          onClick={() => { setReplyTo(m); setReactFor(null); sounds.click(); }}>
                          <Icon name="reply" size={17} /> Reply
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {typing && screen === 'chat' && (
              <div className="msg-row">
                <div className="msg typing-msg"><span /><span /><span /></div>
              </div>
            )}
            {screen === 'ended' && (
              <div className="ended-card">
                <img src="/logo.svg" alt="" />
                <h3>
                  {endReason === 'time' ? 'Time is up — 15 minutes gone'
                    : endReason === 'reported' ? 'Reported. Chat ended.'
                    : 'The stranger left'}
                </h3>
                <p>Every message from that chat has been deleted.</p>
                <div className="ended-actions">
                  <button className="start-btn" onClick={start}>
                    <Icon name="chat" size={19} /> New stranger
                  </button>
                  <button className="ghost-btn" onClick={() => setScreen('home')}>Home</button>
                </div>
              </div>
            )}
          </div>

          {notice && <div className="notice chat-notice">{notice}</div>}
          {screen === 'chat' && (
            <div className="composer-wrap">
              {replyTo && (
                <div className="reply-preview">
                  <Icon name="reply" size={15} />
                  <span>{replyTo.text}</span>
                  <button onClick={() => setReplyTo(null)} aria-label="Cancel reply">
                    <Icon name="close" size={15} />
                  </button>
                </div>
              )}
              <div className="composer">
                <input
                  value={draft}
                  placeholder="Type a message…"
                  maxLength={1000}
                  onChange={(e) => onDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
                />
                <button className="send-btn" onClick={send} disabled={!draft.trim()} aria-label="Send">
                  <Icon name="send" size={19} />
                </button>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
