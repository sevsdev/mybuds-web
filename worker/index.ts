/**
 * The edge Worker. Static files never reach this code (Cloudflare serves them
 * from dist/ directly); only /api/* runs it (see run_worker_first in
 * wrangler.jsonc), plus any non-navigation request for a missing file.
 */
export interface Env {
  /** The static files in dist/, as a binding we can fetch from. */
  ASSETS: Fetcher;
  /** Where the API lives, e.g. https://mybuds-api.onrender.com (a var). */
  API_ORIGIN: string;
  /** Shared with the API so it can reject requests that skipped the edge (a secret). */
  ORIGIN_VERIFY_SECRET: string;
}

/**
 * The API trusts a request only if this header carries the shared secret.
 * Not exported: every export of a Worker's main module must be a handler.
 */
const ORIGIN_VERIFY_HEADER = 'X-Origin-Verify';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    // Same path and query, different host: /api/v1/health?x=1 on the Worker
    // becomes https://mybuds-api.onrender.com/api/v1/health?x=1.
    const upstream = new URL(url.pathname + url.search, env.API_ORIGIN);

    // Copies method, headers and body from the browser's request. set()
    // overwrites, so a client can't send its own guess of the secret.
    const proxied = new Request(upstream, request);
    proxied.headers.set(ORIGIN_VERIFY_HEADER, env.ORIGIN_VERIFY_SECRET);

    // redirect: 'manual' hands any API redirect back to the browser instead
    // of following it here at the edge.
    return fetch(proxied, { redirect: 'manual' });
  },
} satisfies ExportedHandler<Env>;
