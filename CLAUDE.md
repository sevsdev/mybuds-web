# CLAUDE.md

Guidance for Claude Code in this repository.

## What this repo is

`mybuds-web`: the React frontend of **mybuds**, plus (soon) the edge Worker that serves it. It's one repo of a polyrepo:

- `../mybuds`: the **docs hub** (private). Product spec, domain rules, architecture, ADRs, roadmap. **Read it before changing behavior**: `docs/business-rules.md`, `docs/domain-decisions.md`, `docs/ARCHITECTURE.md` (§8 frontend, §9 Storybook, §10 testing), `docs/ROADMAP.md`, `docs/adr/`. Start sessions with `claude --add-dir ../mybuds --add-dir ../mybuds-api` if `.claude/settings.local.json` doesn't already add them.
- `../mybuds-api`: the NestJS backend. This repo only knows it through the generated **OpenAPI** contract (orval client). No shared code package.

## Commands

`npm run dev` (proxies `/api` → `localhost:3000`) · `npm run build` · `npm run lint` (oxlint) · `npm run typecheck` · `npm test` (Vitest) · `npm run format:check`. Node 24 (`.nvmrc`).

## Architecture rules (details in ../mybuds/docs/ARCHITECTURE.md §8)

- **MVVM:** Model = API client + TanStack Query + pure helpers (`features/<x>/model/`). ViewModel = a custom hook per screen or stateful organism (`view-models/useXPageViewModel.ts`), no JSX. View = **only renders** (`views/XPageView.tsx`), no fetching, no business logic. A container (`XPage.tsx`) wires VM → View. Small components don't need a VM.
- **Atomic Design** in `src/design-system/` (tokens, atoms, molecules, organisms, templates): domain-agnostic, never fetches, every component has stories. Domain-aware pieces live in `features/<x>/components/`.
- **Styling:** CSS Modules + CSS custom-property tokens from the approved mockup (`../mybuds/docs/mockups/`). Green/red are semantic and never used alone (always with a sign, icon or label).
- **Co-location:** `X.tsx`, `X.module.css`, `X.stories.tsx`, `X.test.tsx`, `index.ts` in one folder.
- **Money:** arrives as a decimal **string**, formatted with `Intl.NumberFormat`. **No money arithmetic on the client, ever.** Never convert money to a JS `number`.
- **Tenancy:** the tenant is a **bud** (`budId` in routes and code). The API returns 404 to non-members; the UI treats that as "not found", not as an error to retry.
- The generated API client (`shared/api/generated/`) is never hand-edited.
- User-facing text is Brazilian Portuguese (keep domain terms: Meses, Carteira, Dívidas…); code identifiers are English.

## Testing

**Testing Trophy** (ARCHITECTURE §10): every test must guard a bug you can name; assert behavior, not calls. **No coverage target.**

Stack: **Vitest** + **React Testing Library** (query by role/label, like a user) + **MSW** (mock the network, not your code; unhandled requests fail the test) · **Storybook** stories for every design-system component and page View (fake VM props, MSW for anything that fetches) · **Playwright** for 3–5 critical journeys later.

## How to work with this user

**Start by reading `../mybuds/docs/guides/web-guide.md`**: the current state and the next steps. Its working rules come from `../mybuds/docs/guides/backend-guide.md` §1–2.

- The user is building mybuds **to learn software engineering for their next job**. You are their **teacher**, not just a code generator.
- **Mode A:** you write the code, and **every change gets an explanation**: why, what's interesting, the trade-off (🎓 / ⚖️). Keep it short.
- **Small pieces, one concept at a time** (e.g. "the story file", then "the Storybook config"), not a whole scaffold at once. After the web scaffold the user said: _"what I see in the repo is a bunch of files, I don't know their order or relations; you've done too much and explained too little."_
- **For each piece, give a guided tour in reading order:** entry point → what calls what, a small diagram of how the files relate, and exact `file:line` pointers. Explain each config file by the question it answers. **Pause** and check understanding before the next piece.
- Name the **AWS equivalent** when touching infrastructure (Worker ≈ CloudFront + Lambda@Edge, static assets ≈ S3, Worker secret ≈ Secrets Manager).
- Commit messages: **one line**, Conventional Commits, no body.
- Work on branches + PRs once the GitHub repo exists; don't push to `main` or merge unless asked. **Exception:** the docs hub (`../mybuds`) commits straight to its `main`, and you may push those without asking.
- Never commit secrets, and never ask the user to paste tokens or connection strings into chat.
- **Never kill processes by name** (`pkill node`, `killall node`). Stop only the specific PID you started, with a `trap`/`finally`.
- After each piece, record the new state in `../mybuds/docs/guides/web-guide.md` §1 (it's the hand-off between sessions and machines).
- Decisions not covered by the docs: recommend one and ask. Significant ones become an ADR in `../mybuds/docs/adr/`.
