// Alap chat engine — plain HTTP polling, so it runs on Vercel
// (no WebSocket needed) and on localhost/Termux with the same code.
//
// Rules:
// - One chat lasts at most MAX_CHAT_MINUTES (15). Then it ends for both.
// - Messages live only for the chat and are deleted when it ends
//   (TTL as a safety net). No accounts, no history, no online counter.
import { getStore } from './store.js';
const store = new Proxy({}, { get: (_, k) => getStore()[k].bind(getStore()) });

export const MAX_CHAT_MINUTES = 15;
const SESSION_TTL = (MAX_CHAT_MINUTES + 5) * 60;
const USER_TTL = 90;
const STALE_MS = 15000;

const BLOCK =
  /(https?:\/\/|www\.|wa\.me|t\.me|telegram|whatsapp|facebook\.com|instagram\.com|\b\d[\d\s-]{6,}\d\b)/i;

const uKey = (id) => `alap:user:${id}`;
const sKey = (id) => `alap:session:${id}`;
const mKey = (id) => `alap:msgs:${id}`;
const QUEUE = 'alap:queue';

const now = () => Date.now();
const rid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);


async function queueAll() { return (await store.get(QUEUE)) || []; }
async function queueSave(q) { await store.set(QUEUE, q, 300); }
async function queueAdd(id) { const q = await queueAll(); if (!q.includes(id)) { q.push(id); await queueSave(q); } }
async function queueRemove(id) { const q = await queueAll(); await queueSave(q.filter((x) => x !== id)); }
async function msgsAll(sid) { return (await store.get(mKey(sid))) || []; }
async function msgsSave(sid, msgs) { await store.set(mKey(sid), msgs, SESSION_TTL); }

async function getUser(id) { return id ? store.get(uKey(id)) : null; }
async function saveUser(id, user) { await store.set(uKey(id), user, USER_TTL); }

async function endSession(session, reason) {
  if (!session || session.ended) return;
  session.ended = true;
  session.reason = reason;
  await store.set(sKey(session.id), session, 120);
  await store.del(mKey(session.id)); // messages gone the moment chat ends
}

function compatible(a, b) {
  const aOk = a.pref === 'world' || a.pref === b.country;
  const bOk = b.pref === 'world' || b.pref === a.country;
  return aOk && bOk;
}

async function findPartner(userId, me) {
  // leave any previous session / queue spot
  if (me.session) {
    const old = await store.get(sKey(me.session));
    if (old && !old.ended) await endSession(old, 'left');
    me.session = null;
    me.partner = null;
  }
  await queueRemove(userId);

  const waiting = await queueAll();
  for (const otherId of waiting) {
    if (otherId === userId) continue;
    const other = await getUser(otherId);
    if (!other || now() - other.lastSeen > STALE_MS || other.session) {
      await queueRemove(otherId);
      continue;
    }
    if (!compatible(me, other)) continue;

    await queueRemove(otherId);
    const session = {
      id: rid(),
      a: userId,
      b: otherId,
      startedAt: now(),
      expiresAt: now() + MAX_CHAT_MINUTES * 60 * 1000,
      ended: false,
      reason: null
    };
    await store.set(sKey(session.id), session, SESSION_TTL);
    await msgsSave(session.id, []);
    me.session = session.id;
    me.partner = otherId;
    me.seenUpTo = 0;
    other.session = session.id;
    other.partner = userId;
    other.seenUpTo = 0;
    await saveUser(userId, me);
    await saveUser(otherId, other);
    return { status: 'matched', session };
  }

  await queueAdd(userId);
  await saveUser(userId, me);
  return { status: 'waiting' };
}

async function sessionState(userId, me) {
  if (!me.session) {
    const q = await queueAll();
    return { status: q.includes(userId) ? 'waiting' : 'idle' };
  }
  const session = await store.get(sKey(me.session));
  if (!session) return { status: 'ended', reason: 'left' };
  if (session.ended) return { status: 'ended', reason: session.reason || 'left' };
  if (now() > session.expiresAt) {
    await endSession(session, 'time');
    return { status: 'ended', reason: 'time' };
  }
  const partner = await getUser(me.partner);
  if (!partner || now() - partner.lastSeen > STALE_MS) {
    await endSession(session, 'left');
    return { status: 'ended', reason: 'left' };
  }
  const messages = await msgsAll(session.id);
  return {
    status: 'matched',
    sessionId: session.id,
    expiresAt: session.expiresAt,
    partnerCountry: partner.country,
    partnerTyping: partner.typingUntil > now(),
    partnerSeenUpTo: partner.seenUpTo || 0,
    messages
  };
}

export async function handleChat(body) {
  const { action, userId } = body || {};
  if (!userId || typeof userId !== 'string' || userId.length > 64) {
    return { error: 'bad_user' };
  }
  let me = (await getUser(userId)) || {
    partner: null, session: null, pref: 'world', country: 'BD',
    lang: 'bn', lastSeen: now(), typingUntil: 0, seenUpTo: 0, lastSend: 0
  };
  me.lastSeen = now();

  switch (action) {
    case 'find': {
      me.pref = String(body.pref || 'world').slice(0, 8);
      me.country = String(body.country || 'BD').slice(0, 8).toUpperCase();
      me.lang = String(body.lang || 'bn').slice(0, 8);
      const r = await findPartner(userId, me);
      if (r.status === 'matched') return sessionState(userId, me);
      return { status: 'waiting' };
    }
    case 'poll': {
      await saveUser(userId, me);
      return sessionState(userId, me);
    }
    case 'send': {
      const state = await sessionState(userId, me);
      if (state.status !== 'matched') return state;
      const text = String(body.text || '').slice(0, 1000).trim();
      if (!text) return { error: 'empty' };
      if (now() - (me.lastSend || 0) < 300) return { error: 'slow_down' };
      if (BLOCK.test(text)) return { error: 'blocked' };
      me.lastSend = now();
      await saveUser(userId, me);
      const msg = {
        id: rid(),
        from: userId,
        text,
        replyTo: body.replyTo ? String(body.replyTo).slice(0, 200) : null,
        tag: body.tag ? String(body.tag).slice(0, 40) : null,
        ts: now(),
        reaction: null,
        reactionBy: null
      };
      const list = await msgsAll(me.session); list.push(msg); await msgsSave(me.session, list);
      return { ok: true, msg };
    }
    case 'typing': {
      me.typingUntil = body.on ? now() + 3000 : 0;
      await saveUser(userId, me);
      return { ok: true };
    }
    case 'seen': {
      me.seenUpTo = Math.max(me.seenUpTo || 0, Number(body.upTo) || 0);
      await saveUser(userId, me);
      return { ok: true };
    }
    case 'react': {
      const state = await sessionState(userId, me);
      if (state.status !== 'matched') return state;
      const allowed = ['heart', 'laugh', 'wow', 'sad', 'angry', 'like'];
      if (!allowed.includes(body.reaction)) return { error: 'bad_reaction' };
      const msgs = await msgsAll(me.session);
      const idx = msgs.findIndex((m) => m.id === body.msgId);
      if (idx === -1) return { error: 'no_msg' };
      msgs[idx].reaction =
        msgs[idx].reaction === body.reaction && msgs[idx].reactionBy === userId
          ? null
          : body.reaction;
      msgs[idx].reactionBy = userId;
      await msgsSave(me.session, msgs);
      return { ok: true };
    }
    case 'next':
    case 'report': {
      if (me.session) {
        const old = await store.get(sKey(me.session));
        if (old && !old.ended) {
          await endSession(old, action === 'report' ? 'reported' : 'left');
        }
        me.session = null;
        me.partner = null;
      }
      const r = await findPartner(userId, me);
      if (r.status === 'matched') return sessionState(userId, me);
      return { status: 'waiting' };
    }
    case 'leave': {
      if (me.session) {
        const old = await store.get(sKey(me.session));
        if (old && !old.ended) await endSession(old, 'left');
        me.session = null;
        me.partner = null;
      }
      await queueRemove(userId);
      await saveUser(userId, me);
      return { status: 'idle' };
    }
    default:
      return { error: 'bad_action' };
  }
}
