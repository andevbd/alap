// Storage layer — one tiny interface (get/set/del) for every host:
// - Cloudflare: a single Durable Object (worker/index.js) holds this
//   in-memory store. NOT Workers KV: KV free allows only 1,000 writes/day
//   and changes can take 60s+ to appear in other locations, so live chat
//   matching/messages would break.
// - Vercel: Upstash Redis (free) via REST env vars
// - Localhost / Termux: in-memory Map, nothing on disk
// Chat data always carries a TTL and is deleted when a chat ends.

class MemoryStore {
  constructor() { this.kv = new Map(); }
  async get(key) {
    const e = this.kv.get(key);
    if (!e) return null;
    if (e.expires && e.expires < Date.now()) { this.kv.delete(key); return null; }
    return e.value;
  }
  async set(key, value, ttlSec) {
    this.kv.set(key, { value, expires: ttlSec ? Date.now() + ttlSec * 1000 : 0 });
  }
  async del(key) { this.kv.delete(key); }
}

class RedisStore {
  constructor(url, token) { this.url = url; this.token = token; }
  async cmd(...args) {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args)
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data.result;
  }
  async get(key) {
    const v = await this.cmd('GET', key);
    return v ? JSON.parse(v) : null;
  }
  async set(key, value, ttlSec) {
    if (ttlSec) await this.cmd('SET', key, JSON.stringify(value), 'EX', ttlSec);
    else await this.cmd('SET', key, JSON.stringify(value));
  }
  async del(key) { await this.cmd('DEL', key); }
}

let current = null;

export function initStore(env = {}) {
  const fromProcess = (name) =>
    typeof process !== 'undefined' ? process.env[name] : undefined;
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL ||
    fromProcess('UPSTASH_REDIS_REST_URL') || fromProcess('KV_REST_API_URL');
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN ||
    fromProcess('UPSTASH_REDIS_REST_TOKEN') || fromProcess('KV_REST_API_TOKEN');
  if (url && token) {
    current = new RedisStore(url, token);
  } else if (!(current instanceof MemoryStore)) {
    // Keep the same in-memory store across requests (Durable Object /
    // local server) — recreating it would wipe the queue and chats.
    current = new MemoryStore();
  }
  return current;
}

export function getStore() {
  return current || initStore();
}
