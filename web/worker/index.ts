/**
 * Worker strony JARAN. Statyczne pliki z dist/ serwuje Cloudflare (assets),
 * ten kod dostaje tylko /api/* (run_worker_first w wrangler.jsonc).
 */
import { handleKontakt, type Env } from './kontakt';

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/kontakt') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
      }
      return handleKontakt(request, env);
    }
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
