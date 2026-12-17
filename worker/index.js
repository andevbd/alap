// Cloudflare Worker: serves the built site (Workers Static Assets, dist/)
// and routes POST /api/chat to one global Durable Object.
//
// Why a Durable Object and not Workers KV:
// - KV free plan allows only 1,000 writes/day; every poll/typing/seen
//   update is a write, so one 15-minute chat would burn the whole day.
// - KV is eventually consistent (changes may take 60s+ to show in other
//   locations), so matching and messages would appear late or never.
// A single Durable Object is strongly consistent and keeps chat state in
// memory only — nothing is written to any database, and state disappears
// when the object goes idle. While anyone is waiting/chatting they poll
// every ~1s, which keeps the object awake.
import { handleChat } from '../server/chat-api.js';
import { initStore } from '../server/store.js';

export class AlapRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.chain = Promise.resolve();
    initStore({});
  }

  fetch(request) {
    // Serialize requests so two people pressing Start at the same moment
    // cannot both grab the same waiting stranger.
    const run = async () => {
      try {
        const body = await request.json();
        const result = await handleChat(body || {});
        return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
      } catch (err) {
        console.error(err);
        return Response.json({ error: 'server_error' }, { status: 500 });
      }
    };
    const result = this.chain.then(run, run);
    this.chain = result.then(() => {}, () => {});
    return result;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') {
      if (request.method !== 'POST') {
        return Response.json({ error: 'method_not_allowed' }, { status: 405 });
      }
      const id = env.ALAP_ROOM.idFromName('global');
      return env.ALAP_ROOM.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
