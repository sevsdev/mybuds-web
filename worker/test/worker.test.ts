import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { startTestWorker, TEST_SECRET } from './startTestWorker.ts';

let worker: Awaited<ReturnType<typeof startTestWorker>>;

beforeAll(async () => {
  worker = await startTestWorker();
});
// worker is unset if the Worker failed to start; let that error be the one reported.
afterAll(() => worker?.stop());
beforeEach(() => {
  worker.received.length = 0;
});

// Not covered here: API redirects reaching the browser (redirect: 'manual' in
// worker/index.ts). The test harness sends the Worker's outbound fetches
// through Node's fetch, which follows redirects anyway. Verified by hand with
// `wrangler dev` (2026-11-28): one request to the API, the 302 reaches the client.
describe('edge Worker', () => {
  // Guards: a missing header or a dropped query string at the edge.
  it('forwards app requests to the API with path, query and the origin secret', async () => {
    const response = await worker.fetch('/api/v1/health?x=1');

    expect(await response.json()).toEqual({ from: 'fake-api' });
    expect(worker.received).toHaveLength(1);
    expect(worker.received[0].url).toBe('/api/v1/health?x=1');
    expect(worker.received[0].headers['x-origin-verify']).toBe(TEST_SECRET);
  });

  // Guards: without run_worker_first, an /api URL opened in the browser is
  // answered by the SPA fallback with index.html (seen in piece 3a).
  it('sends /api/* page loads to the API, not to the SPA fallback', async () => {
    const page = await worker.navigate('/api/v1/health');

    expect(page.contentType).toContain('application/json');
    expect(worker.received).toHaveLength(1);
  });

  // Guards: a client value passed through would look like it came from the edge.
  it('replaces a secret sent by the client', async () => {
    await worker.fetch('/api/v1/health', {
      headers: { 'X-Origin-Verify': 'guessed' },
    });

    expect(worker.received[0].headers['x-origin-verify']).toBe(TEST_SECRET);
  });

  // Guards: rebuilding the request from the URL alone turns every call into a body-less GET.
  it('forwards the method and the body', async () => {
    await worker.fetch('/api/v1/things', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"amount":"10.50"}',
    });

    expect(worker.received[0].method).toBe('POST');
    expect(worker.received[0].body).toBe('{"amount":"10.50"}');
  });

  // Guards: without the SPA fallback, F5 on an app route is a 404.
  it('serves index.html for app routes, without calling the API', async () => {
    const page = await worker.navigate('/buds/42/meses');

    expect(page.status).toBe(200);
    expect(page.body).toContain('<div id="root">');
    expect(worker.received).toHaveLength(0);
  });
});
