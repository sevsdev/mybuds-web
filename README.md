# mybuds-web

React frontend of **mybuds**. Product spec, architecture and roadmap live in the private docs hub (`../mybuds`).

## Commands

`npm run dev` (proxies `/api` to the API on `localhost:3000`) · `npm run build` · `npm run lint` (oxlint) · `npm run typecheck` · `npm test` (Vitest + React Testing Library + MSW) · `npm run format:check`. Node 24 (`.nvmrc`).

**First run on a fresh clone:** `npm ci`, then `npx playwright install chromium` (the Storybook tests run in headless Chromium) and `cp .dev.vars.example .dev.vars` (local Worker values).

More: `npm run storybook` (component catalog, port 6006) · `npm run build-storybook` · `npm run preview:edge` (build + the edge Worker locally via `wrangler dev`, port 8787).
