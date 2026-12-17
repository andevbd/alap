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
