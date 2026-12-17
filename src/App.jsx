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
  ['timer', 'No time limit', 'Talk as long as you both want. The chat only ends when one of you leaves.'],
  ['block', 'Numbers & links blocked', 'Phone numbers and links are stopped automatically, so nobody can drag you off-site.'],
  ['bolt', 'Instant matching', 'One tap and you are talking. No sign-up wall, no waiting room, no nonsense.']
];

const STEPS = [
  ['1', 'Pick your country', 'Tell Alap where you are and who you want to meet — worldwide or one country.'],
  ['2', 'Tap Start chatting', 'You are matched with a random stranger in seconds. Say hello.'],
  ['3', 'Next stranger', 'Press Next whenever you are done and meet someone new.']
];

const FAQS = [
  ['Do I need an account?', 'No. There is no sign-up, no email, no password. Open Alap, tap Start, and you are chatting.'],
  ['Are my chats saved?', 'No account, no history on our side. When a chat ends it stays on your screen so you can screenshot it, but we never store it.'],
  ['Is there a time limit?', 'No. Talk as long as you like — there is no timer cutting you off. The chat ends only when one of you presses Next or leaves.'],
  ['Can I choose who I talk to?', 'You choose the country, fate chooses the person. Pick worldwide for anyone on Earth, or one country to meet people from there.'],
  ['What if someone is rude?', 'Tap Report. The chat ends instantly, the messages are deleted, and you are matched with someone new.']
];


const EMOJI_RE = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
function renderText(text) {
  const parts = text.split(EMOJI_RE).filter(Boolean);
  return parts.map((part, i) => {
    if (/^\p{Extended_Pictographic}/u.test(part)) {
      const code = [...part].map((c) => c.codePointAt(0).toString(16)).filter((c) => c !== 'fe0f').join('-');
      return <img key={i} className="ios-emoji" alt={part}
        src={`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${code}.png`}
        onError={(e) => { e.currentTarget.replaceWith(part); }} />;
    }
    return <span key={i}>{part}</span>;
  });
}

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
  const [endReason, setEndReason] = useState('');
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [reactFor, setReactFor] = useState(null);
  const [notice, setNotice] = useState('');
  const [listening, setListening] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState(null);
  const recRef = useRef(null);
  const draftRef = useRef(null);
  useEffect(() => {
    const el = draftRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    el.scrollTop = el.scrollHeight;
  }, [draft]);
  const listeningRef = useRef(false);
  useEffect(() => { listeningRef.current = listening; }, [listening]);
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
          if (lastIn && lastIn.ts > seenSentRef.current) {
            seenSentRef.current = lastIn.ts;
            api('seen', { upTo: lastIn.ts }).catch(() => {});
          }
        } else if (r.status === 'ended') {
          sounds.end();
          setEndReason(r.reason || 'left');
          setScreen('ended');
        } else if (r.status === 'waiting') {
          setScreen('waiting');
        }
      } catch {}
    };
    poll();
    const id = setInterval(poll, 900);
    return () => { alive = false; clearInterval(id); };
  }, [screen === 'waiting' || screen === 'chat']);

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


  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setNotice('Voice typing is not supported in this browser. Try Chrome.');
      setTimeout(() => setNotice(''), 3500);
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = voiceLang || (country === 'BD' ? 'bn-BD' : country === 'IN' ? 'hi-IN' : (navigator.language || 'en-US'));
    rec.interimResults = true;
    rec.continuous = true;
    let base = draft ? draft.trim() + ' ' : '';
    let finalText = '';
    rec.onstart = () => { setListening(true); sounds.click(); };
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      setDraft(base + finalText + interim);
    };
    rec.onerror = (e) => { if (e.error === 'not-allowed') setListening(false); };
    rec.onend = () => {
      if (recRef.current === rec && listeningRef.current) {
        base = base + finalText;
        finalText = '';
        try { rec.start(); } catch { setListening(false); }
      }
    };
    setListening(true);
    rec.start();
  };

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
        <div className="header-pill">
          <button aria-label="Sound"
            onClick={() => { const m = !muted; setMuted(m); setMutedState(m); if (!m) sounds.click(); }}>
            <Icon name={muted ? 'volumeOff' : 'volume'} size={18} />
          </button>
          <span />
          <button aria-label="Theme"
            onClick={() => { sounds.click(); setTheme(theme === 'light' ? 'dark' : 'light'); }}>
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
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
                conversation with no time limit. No account, no history — when the chat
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
                  <img className="avatar-img" src="/avatar-anon.svg" alt="" />
                  <div>
                    <strong>Stranger</strong>
                    <small>Somewhere on Earth</small>
                  </div>
                  <span className="phone-timer">Anonymous</span>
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
              <div className="float-chip chip-c"><Icon name="timer" size={16} /> No time limit</div>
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
            <img className="avatar-img" src="/avatar-anon.svg" alt="" />
            <div className="chat-bar-info">
              <strong>Stranger</strong>
              <span className="online-dot">Anonymous chat</span>
            </div>
            
            <button className="bar-btn next-btn" onClick={() => next('next')}>
              <Icon name="next" size={17} /><span>Change</span>
            </button>
          </div>

          <div className="messages" ref={scrollRef}>
            <div className="system-note">
              <Icon name="shield" size={14} />
              You are chatting with a stranger. Be kind, have fun.
            </div>
            {messages.map((m) => {
              const mine = m.from === userId;
              return (
                <div key={m.id} className={'msg-row' + (mine ? ' mine' : '')}>
                  <img className="msg-avatar" src="/avatar-anon.svg" alt="" />
                  <div className="msg-wrap">
                    <div className={'msg' + (mine ? ' mine' : '')}
                      onClick={() => !m.pending && setReactFor(reactFor === m.id ? null : m.id)}>
                      {m.replyTo && <div className="msg-quote">{m.replyTo}</div>}
                      <span>{renderText(m.text)}</span>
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
                            <ReactionIcon name={r} size={32} />
                          </button>
                        ))}
                        <button className="react-reply"
                          onClick={() => { setReplyTo(m); setReactFor(null); sounds.click(); }}>
                          <Icon name="reply" size={17} /> Reply
                        </button>
                        <button className="react-reply"
                          onClick={() => { navigator.clipboard?.writeText(m.text); setReactFor(null); sounds.click(); }}>
                          <Icon name="copy" size={16} /> Copy
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {screen === 'chat' && messages.length === 0 && (
              <div className="icebreakers">
                <p>Say hello — or tap one:</p>
                <div>
                  {['Hi! Where are you from?', 'What are you doing right now?', 'Tell me something funny'].map((q) => (
                    <button key={q} onClick={() => { setDraft(q); }}>{q}</button>
                  ))}
                </div>
              </div>
            )}
            {typing && screen === 'chat' && (
              <div className="msg-row">
                <div className="msg typing-msg"><span /><span /><span /></div>
              </div>
            )}
            {screen === 'ended' && (
              <div className="ended-card">
                <img src="/logo.svg" alt="" />
                <h3>
                  'The stranger left'
                </h3>
                <p>The chat stays on your screen — screenshot it if it was funny. Find a new partner?</p>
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
              {emojiOpen && (
                <div className="emoji-row">
                  {['😀','😂','😍','😎','🤔','😴','🥳','😭','🔥','❤️','👍','🙏','🎉','👀','💯','🤝'].map((e) => (
                    <button key={e} onClick={() => { setDraft(draft + e); sounds.click(); }}>
                      {renderText(e)}
                    </button>
                  ))}
                </div>
              )}
              <div className="composer">
                <textarea
                  ref={draftRef}
                  value={draft}
                  rows={1}
                  placeholder={listening ? 'Listening… speak now' : 'Type a message…'}
                  maxLength={1000}
                  onChange={(e) => onDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                />
                <button className="mic-btn" onClick={() => setEmojiOpen(!emojiOpen)} aria-label="Emoji">
                  <Icon name="smile" size={20} />
                </button>
                <button className="lang-chip" title="Voice language"
                  onClick={() => {
                    const order = ['bn-BD', 'hi-IN', 'en-US'];
                    const cur = voiceLang || (country === 'BD' ? 'bn-BD' : country === 'IN' ? 'hi-IN' : 'en-US');
                    setVoiceLang(order[(order.indexOf(cur) + 1) % order.length]);
                    sounds.click();
                  }}>
                  {(voiceLang || (country === 'BD' ? 'bn-BD' : country === 'IN' ? 'hi-IN' : 'en-US')) === 'bn-BD' ? 'বাংলা'
                    : (voiceLang || '') === 'hi-IN' ? 'हिन्दी' : 'EN'}
                </button>
                <button className={'mic-btn' + (listening ? ' listening' : '')}
                  onClick={startVoice} aria-label="Voice typing" title="Voice typing">
                  <Icon name="mic" size={20} />
                </button>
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
