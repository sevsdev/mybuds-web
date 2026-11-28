import { createServer, request, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createTestHarness } from 'wrangler';

/** What the fake API saw, so tests can assert what the Worker forwarded. */
export interface ReceivedRequest {
  method: string;
  url: string;
  headers: IncomingHttpHeaders;
  body: string;
}

export const TEST_SECRET = 'test-secret';

/**
 * Runs the real Worker (Workers runtime + wrangler.jsonc + dist/) in front of
 * a fake API. This is the only file that knows HOW the Worker is started:
 * when @cloudflare/vitest-pool-workers supports our Vitest, only this changes.
 */
export async function startTestWorker() {
  const received: ReceivedRequest[] = [];

  // A real HTTP server, not MSW: the Worker runs in another process (workerd),
  // which MSW can't intercept.
  const api = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      received.push({
        method: req.method ?? '',
        url: req.url ?? '',
        headers: req.headers,
        body,
      });
      res
        .writeHead(200, { 'content-type': 'application/json' })
        .end('{"from":"fake-api"}');
    });
  });
  await new Promise<void>((resolve) => api.listen(0, '127.0.0.1', resolve));
  const { port } = api.address() as AddressInfo;

  const harness = createTestHarness({
    workers: [
      {
        configPath: './wrangler.jsonc',
        vars: { API_ORIGIN: `http://127.0.0.1:${port}` },
        secrets: { ORIGIN_VERIFY_SECRET: TEST_SECRET },
      },
    ],
  });
  const { url } = await harness.listen();

  return {
    /** A request made by the app's code (fetch from the page). */
    fetch: harness.fetch,
    /** A page load: address bar, F5, a shared link. */
    navigate: (path: string) => navigate(new URL(path, url)),
    received,
    async stop() {
      await harness.close();
      await new Promise((resolve) => api.close(resolve));
    },
  };
}

/**
 * Browsers mark page loads with `Sec-Fetch-Mode: navigate`, and that header
 * decides whether the SPA fallback answers. Node's fetch always overwrites it
 * with `cors`, so page loads go through node:http instead.
 */
function navigate(url: URL) {
  return new Promise<{ status: number; contentType: string; body: string }>(
    (resolve, reject) => {
      request(url, { headers: { 'Sec-Fetch-Mode': 'navigate' } }, (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () =>
          resolve({
            status: res.statusCode ?? 0,
            contentType: res.headers['content-type'] ?? '',
            body,
          }),
        );
      })
        .on('error', reject)
        .end();
    },
  );
}
