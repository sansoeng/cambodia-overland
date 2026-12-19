# Cambodia Overland — Architecture (living reference)

**Last verified:** 2026-12-07 · **Verified by:** agent (live Cloudflare Tunnel, Access, Netcup Docker, and static deploys)
**Audience:** humans and AI agents working in this repo.

> Snapshot of how the site is wired **today**, plus the decisions behind it. Read this before changing
> hosting, ports, CI, or the enquiry flow. Update it in the same commit when the architecture changes.
> Secrets never belong here — names only.

---

## 1. Snapshot

| Piece | Value |
| --- | --- |
| Repo | `github.com/sansoeng/cambodia-overland` |
| Local path | `~/Desktop/git-projects/cambodia-overland` |
| Default branch | `main` (also triggers deploy on `production`) |
| Public site | https://cambodiaoverlandtravel.com (prod) · https://staging.cambodiaoverlandtravel.com (staging) |
| Host | **Cloudflare Workers (100% static assets, 0 Worker requests)** — `cambodia-overland` (main) and `cambodia-overland-staging` (staging branch) |
| CI | `.github/workflows/deploy.yml` — Node 22, pnpm 12, `wrangler deploy` |
| Build output | `dist/` (git-ignored) |
| Backend | **Netcup Node 22 / Hono + SQLite** (`server/`, isolated Docker container on `127.0.0.1:8788`) reached via **Cloudflare Tunnel (`netcup-cambodia`)** → Caddy (`127.0.0.1:8080`) |
| Public API | `https://api.cambodiaoverlandtravel.com` (public content, leads, media; `/api/admin/*` hard-blocked with `404`) |
| CMS / Admin | **Custom Admin Console** (`src/admin/*`, BCE Base/shadcn design system) served same-origin at `https://admin.cambodiaoverlandtravel.com` with **Telegram Login OIDC** (`oauth.telegram.org`, shared `/opt/apps/shared/telegram-admins.json` whitelist; no Cloudflare Access app) |
| Firewall & Backups | Netcup UFW locked to SSH (`22/tcp`) only; daily SQLite `VACUUM INTO` backups via `/etc/cron.d/cambodia-backups` (30-day retention) |
| Analytics | **none configured** (`site.json` has no `analytics` key; the Vite plugin would inject GA if set) |
| Launch state | `#/` serves `ComingSoonPage` in production (see §4) |

---

## 2. Request flow

```
Public Visitor (0 Cloudflare Worker requests)
  cambodiaoverlandtravel.com / www ──▶ Cloudflare Workers Static Assets (cambodia-overland)
  staging.cambodiaoverlandtravel.com ─▶ Cloudflare Workers Static Assets (cambodia-overland-staging)
        └─▶ React 19 SPA (hash routes #/tours, #/about, #/stories/<slug>, …)
              └─▶ CORS fetch to https://api.cambodiaoverlandtravel.com/api/*
                    ──▶ Cloudflare Tunnel (netcup-cambodia)
                    ──▶ Netcup Caddy (127.0.0.1:8080, blocks /api/admin/* → 404)
                    ──▶ cambodia-overland-api container (127.0.0.1:8788, SQLite + media)

Admin User (0 Cloudflare Worker requests, zero CORS/cookie issues)
  admin.cambodiaoverlandtravel.com ──▶ Cloudflare Tunnel (netcup-cambodia)
        ──▶ Netcup Caddy (127.0.0.1:8080)
              ├─ /api/admin/auth/telegram/* ──▶ Telegram Login OIDC (oauth.telegram.org, PKCE S256, RS256 JWKS)
              ├─ /api/* ──▶ cambodia-overland-api (127.0.0.1:8788, __Host-admin_session + IP-bound + live whitelist)
              └─ /*     ──▶ static /opt/apps/cambodia-overland/dist (same-origin Admin SPA)
```

Full deployment & ops guide: [`NETCUP-DEPLOY.md`](NETCUP-DEPLOY.md).

### Enquiry flow detail

- `src/BookingDialog.tsx` and `src/ContactPage.tsx` submit leads to `POST https://api.cambodiaoverlandtravel.com/api/leads` (stored in SQLite and viewable in Admin → Leads), falling back cleanly to Web3Forms / `mailto:` if configured or offline.

---

## 3. Build & hosting

### Production & staging

| | Production | Staging |
| --- | --- | --- |
| Branch | `main` (legacy `production` also deploys) | `staging` |
| Pages project | `cambodia-overland` | `cambodia-overland-staging` |
| Build | `pnpm build` | `pnpm build:staging` |
| Domain | `cambodiaoverlandtravel.com` + `www` | `staging.cambodiaoverlandtravel.com` |
| Indexing | allowed | blocked (robots + `_headers` + meta) |

1. Push to the branch (or dispatch the workflow manually).
2. GitHub Actions installs with pnpm 12, runs `pnpm typecheck`, builds with the right mode.
3. `npx wrangler deploy` (prod) or `npx wrangler deploy --config wrangler.staging.jsonc`.
4. Cloudflare serves the deployment from the static-asset Worker; rollback is `wrangler rollback`.

Staging builds run `scripts/postbuild.mjs`, which rewrites `robots.txt`, writes `_headers` with
`X-Robots-Tag: noindex` and replaces the robots meta tag. Production builds skip it.

Detailed runbook: [`CLOUDFLARE.md`](CLOUDFLARE.md).

### Figma Make helpers (not the production path)

`.figma/make/deploy` and `.figma/make/deploy-preview` run `pnpm build` and then
`figma make deploy --build-dir dist`. These belong to the Figma Make workspace and require the Make
CLI. GitHub Pages is the configured public host; confirm with the owner before using the Make deploy
scripts.

### Local

| Mode | Command | Port |
| --- | --- | --- |
| Dev server | `pnpm dev` | `$PORT` or **8443** |
| Dev when 8443 is taken | `PORT=8444 pnpm dev` | 8444 |
| Production preview | `pnpm preview` | Vite default (4173) |

`vite.config.ts` parses `process.env.PORT || '8443'` for both `server` and `preview`.

**Port collision with BCE:** `~/Desktop/BCE` is a separate site whose dev server also defaults to
8443. Only one can bind. Check ownership before assuming:

```sh
lsof -nP -iTCP:8443 -sTCP:LISTEN
ps -o command= -p <pid>     # expect .../BCE/node_modules/.bin/vite for the other project
```

A 200 response is not proof of identity — verify the page title is
`Expeditions & Adventure Tours in Cambodia`.

---

## 4. Runtime architecture

### Entry and routing

```
index.html
  ├─ inline loader script  → adds .is-loading/.has-loader before paint (skipped for inner pages,
  │                          reduced motion, and in-site #section arrivals)
  ├─ figma:* placeholders  → replaced by the Vite plugin from .figma/make/site.json
  │                          (title, description, lang, icons, OG image, robots)
  └─ <div id="root">       → src/main.tsx
                               ├─ startSmoothScroll()  (Lenis + GSAP ticker)
                               └─ <App/>               (hash router + page transitions)
```

- Routes are a plain object in `App.tsx`; no router dependency.
- `#/stories/<slug>` and `#/regions/<slug>` are prefix-matched and rendered by `BlogPostPage` /
  `RegionPage`.
- Route changes run through an overlay transition (logo assembled from `src/logoParts.ts`). Unknown
  routes fall back to `Home`.
- Deep links must use the hash. `https://…/about` returns a GitHub Pages 404.

### Launch gate

`isStagingEnvironment()` returns true for `localhost`, `127.0.0.1`, `staging.*` hosts,
`?staging` / `?preview` query strings, `#/staging` / `#/preview` hashes, and a remembered
`sessionStorage.cambodia_staging_mode`. Only then does `#/` render the real `Home`; otherwise the
visitor gets `ComingSoonPage`. A fixed `StagingBadge` appears in those modes.

**This is the production switch.** Launching the full site = changing that mapping, not editing CSS.

### Scrolling and motion

- `src/smooth.ts` owns a single Lenis instance, driven by GSAP's ticker so ScrollTrigger stays in
  sync. `prefers-reduced-motion: reduce` disables it entirely.
- `scrollToTarget()` handles in-page `#section` links; `#/route` hashes are left to the router.
- `lockScroll()` is reference-counted so stacked overlays release scrolling only when the last closes.
- Components create GSAP contexts inside `useLayoutEffect` and revert them on unmount.
  `usePinRefresh()` schedules `ScrollTrigger.refresh()` after layout changes.

### Content model

| Content | Source of truth |
| --- | --- |
| Tours (carousel + listing) | `src/content.tsx` → `tours`, `moreTours`, `allTours` |
| Stories (summaries) | `src/content.tsx` → `stories` |
| Story bodies | `src/blogPosts.ts` keyed by slug |
| Regions | `src/regions.ts` (3 slugs) |
| Package itinerary | `src/PackageDetails.tsx` — hard-coded for one trip |
| Images | `src/siteImages.ts` → `public/assets/*` or absolute URLs |
| Contact details | `src/ContactPage.tsx` → `contact` |
| Navigation | `src/SiteNav.tsx` → `primaryNav`, `secondaryNav`, `socials` |
| SEO / title / description | `.figma/make/site.json` + static tags in `index.html` |

---

## 5. Environment matrix

| Variable | Where | Required | Effect when missing |
| --- | --- | --- | --- |
| `PORT` | shell at dev time | no | dev server uses 8443 |
| `SITE_ENV` | build time (`build:staging` sets it) | no | build is treated as production |
| `VITE_WEB3FORMS_ACCESS_KEY` | `.env` / CI secret at build time | no | booking dialog falls back to `mailto:` |
| `CLOUDFLARE_API_KEY` | repo secret + local `.env` | yes (deploy) | `wrangler pages deploy` fails |
| `CLOUDFLARE_EMAIL` | repo secret + local `.env` | yes with a Global key | auth fails |
| `CLOUDFLARE_ACCOUNT_ID` | repo secret + local `.env` | yes | wrangler cannot pick an account |

Cloudflare credentials belong to the **Overland account**, not BCE's. No secrets are stored in the
repo; `.env` is git-ignored (`.env.example` is tracked).

---

## 6. Known issues / follow-ups

1. **Aeonik font preloads** in `index.html` reference files that are not in `public/fonts/` (the site
   actually uses PP Neue Montreal). Harmless 404-free dead weight — remove the preloads.
2. **`#/package` is single-trip.** The page hard-codes the Cambodia Discovery itinerary; the other
   tours have no detail page.
3. **Bundle size.** The main chunk is ~506 kB raw / ~167 kB gzipped and Vite warns above 500 kB.
   Code-splitting `PackageDetails` and the GSAP-heavy sections is the obvious next step.
4. **Hero video is borrowed footage** (`d1z1bhj01il1nu.cloudfront.net`) from the reference design.
   Replace with owned Cambodia footage before launch.
5. **`index.html` `lang` is a placeholder** (`<!-- figma:lang -->`) filled by the plugin from
   `site.json`. Keep both in sync if the language changes.
6. **Sitemap lists hash URLs** with a 2026-11-08 `lastmod`. Regenerate when routes or dates change.

---

## 7. Decision log

| Date | Decision | Why |
| --- | --- | --- |
| 2026-11-14 | **Cut production over from GitHub Pages to the Cloudflare Worker** (apex + `www`), then disabled Pages | Two hosts would drift; the site is still behind the coming-soon gate so exposure was minimal; rollback documented in `CLOUDFLARE.md` |
| 2026-11-14 | **Cloudflare (Workers static assets) with two environments** (prod `main`, staging `staging`) replaces GitHub Pages | Domain DNS already on Cloudflare; BCE uses the same model; staging needs a real isolated deploy with noindex; Cloudflare retired standalone Pages so new projects are Workers |
| 2026-11-14 | Overland Cloudflare is managed with the shared sansoeng16 Global API key; `CLOUDFLARE_ACCOUNT_ID` selects the Overland account | The account was granted full access; one credential, explicit account pinning, no second secret to rotate |
| 2026-11-14 | Staging noindex enforced at three layers (`robots.txt`, `_headers`, meta) | A single mechanism is too easy to bypass or forget |
| 2026-11-14 | Removed the old staging **proxy Worker** (`staging…/*` route + `100::` record) that re-fetched production | It duplicated production content with no isolation; replaced by a real staging build |
| 2026-11-14 | Canonical repo is `~/Desktop/cambodia-overland`; duplicate `cambodia-overland 2` and the Nov-10 zip removed | The duplicate was a git-less copy with byte-identical `src/`; the real repo already had history, a remote, and CI |
| 2026-11-14 | Docs restructured: this file + a project-specific `AGENTS.md` + a global agent map | Prior guide was generic Figma Make scaffold text that described neither the site nor the deploy path |
| 2026-12-07 | Redesigned API + Admin for **0 Cloudflare Worker requests**: public Cloudflare static assets call `https://api.cambodiaoverlandtravel.com` directly; `admin.cambodiaoverlandtravel.com` serves Admin UI + `/api/*` same-origin from Netcup Caddy behind Cloudflare Access | Eliminates Worker request quota usage, removes Origin Rule/CORS fragility, and enables end-to-end Let's Encrypt HTTPS on `api.*` and `admin.*`; see [`NETCUP-DEPLOY.md`](NETCUP-DEPLOY.md) |
| 2026-12-07 | Added separate Admin Console (Base/Uber design system, English-only) + isolated Netcup Node/SQLite backend (`server/`, `:8788`) with Cloudflare Access | Matches BCE Admin architecture while keeping backend isolated on Netcup; see [`NETCUP-DEPLOY.md`](NETCUP-DEPLOY.md) |
| 2026-12-16 | Replaced Cloudflare Access with Telegram Login OIDC (`oauth.telegram.org`, PKCE S256, RS256 JWKS) backed by the shared `/opt/apps/shared/telegram-admins.json` whitelist; 30-day SHA-256 session cookie bound to `CF-Connecting-IP`, live whitelist re-check and fail-closed `503 auth_not_configured` | `server/src/auth.ts`, `server/src/db.ts`, `server/src/index.ts`, `server/src/routes/*`, `src/admin/adminApi.ts`, `src/admin/AdminApp.tsx`, `server/docker-compose.yml`, `server/.env.example`, `docs/NETCUP-DEPLOY.md` | typecheck + build clean; live checks pending cutover verification |
| pre-existing | Hash routing, no router library | GitHub Pages has no rewrite rules; hash routes need no 404 hack |
| pre-existing | Static content in TypeScript | No backend budget; editor-friendly and type-checked |

---

## Updating this file

Change it in the same commit when you: alter hosting/CI, add an env var or backend, change the launch
gate, change ports, or add/remove a top-level tool. Keep the snapshot table first and append to the
decision log rather than rewriting history.
