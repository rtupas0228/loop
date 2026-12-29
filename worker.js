import { onRequest } from './functions/api/chat.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/chat') {
      return onRequest({ request, env });
    }

    if (pathname.startsWith('/api/')) {
      return Response.json(
        { error: 'API route not found.' },
        { status: 404 }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
