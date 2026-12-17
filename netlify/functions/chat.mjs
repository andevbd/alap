import { handleChat } from '../../server/chat-api.js';

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405 });
  }
  try {
    const body = await req.json();
    const result = await handleChat(body || {});
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'server_error' }, { status: 500 });
  }
};
