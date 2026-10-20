/**
 * Body of GET /api/v1/health. Hand-written for now; from Phase 2 on, API
 * types are generated from the OpenAPI contract (orval).
 */
export interface Health {
  api: 'ok';
  db: 'ok' | 'down';
  version: string;
}

/**
 * 200 and 503 are both real answers from the API (503 = database down) and
 * carry the same body. Anything else means we never reached the API.
 */
export async function fetchHealth(signal?: AbortSignal): Promise<Health> {
  const response = await fetch('/api/v1/health', { signal });
  if (response.status !== 200 && response.status !== 503) {
    throw new Error(`Unexpected health status ${response.status}`);
  }
  return (await response.json()) as Health;
}
