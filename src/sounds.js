let ctx = null;
let muted = localStorage.getItem('alap-muted') === '1';

export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  localStorage.setItem('alap-muted', v ? '1' : '0');
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {}
}

export const sounds = {
  click: () => tone(620, 0, 0.07, 'triangle', 0.05),
  send: () => { tone(520, 0, 0.09, 'sine', 0.07); tone(780, 0.05, 0.1, 'sine', 0.06); },
  receive: () => { tone(880, 0, 0.1, 'sine', 0.07); tone(1174, 0.07, 0.14, 'sine', 0.06); },
  match: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.18, 'triangle', 0.08)),
  end: () => { tone(440, 0, 0.16, 'sine', 0.06); tone(330, 0.12, 0.22, 'sine', 0.06); },
  react: () => { tone(990, 0, 0.08, 'triangle', 0.07); tone(1320, 0.05, 0.1, 'triangle', 0.05); },
  pop: () => tone(740, 0, 0.06, 'triangle', 0.05),
  change: () => { tone(660, 0, 0.08, 'sine', 0.06); tone(990, 0.06, 0.1, 'sine', 0.06); },
  voiceStart: () => { tone(587, 0, 0.09, 'sine', 0.06); tone(880, 0.07, 0.11, 'sine', 0.06); },
  voiceStop: () => { tone(880, 0, 0.08, 'sine', 0.05); tone(587, 0.06, 0.1, 'sine', 0.05); }
};
