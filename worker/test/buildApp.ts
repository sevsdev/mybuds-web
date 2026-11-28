import { build } from 'vite';

/**
 * Vitest globalSetup for the worker tests: wrangler.jsonc serves dist/, so
 * build the SPA first (well under a second) instead of requiring a manual
 * `npm run build` before `npm test`.
 */
export default async function buildApp() {
  await build({ logLevel: 'silent' });
}
