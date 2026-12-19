# Zero-Worker-Request Architecture — Cloudflare Tunnel + Netcup Backend + Static Frontend

This project uses **0 Cloudflare Worker requests** for all traffic (public and admin):

| Hostname | Served by | Purpose |
| --- | --- | --- |
| `cambodiaoverlandtravel.com`, `www` | Cloudflare Workers (100% static assets) | Public site (calls `https://api.cambodiaoverlandtravel.com/api/*` directly) |
| `staging.cambodiaoverlandtravel.com` | Cloudflare Workers (100% static assets, `noindex`) | Staging preview (calls `https://api.cambodiaoverlandtravel.com/api/content/bootstrap?mode=staging`) |
| `api.cambodiaoverlandtravel.com` | Cloudflare Tunnel (`netcup-cambodia`) → Netcup Caddy (`127.0.0.1:8080`) → `:8788` | Public API + media (`/api/admin/*` hard-blocked with `404`) |
| `admin.cambodiaoverlandtravel.com` | Tunnel (`netcup-cambodia`) → Netcup Caddy (`127.0.0.1:8080`) → static `dist/` + `/api/*` (`:8788`) with Telegram Login OIDC | Admin Console + Admin API on **same origin** (zero CORS / cookie issues; no Cloudflare Access app) |

## 1. Cloudflare Tunnel & Firewall

- **Tunnel:** `netcup-cambodia` (remotely managed `cloudflared` systemd service on netcup).
- **DNS:** Proxied CNAMEs for `api.cambodiaoverlandtravel.com` and `admin.cambodiaoverlandtravel.com` pointing to `<tunnel-id>.cfargotunnel.com`.
- **Caddy (`/etc/caddy/Caddyfile`):** Bound strictly to `127.0.0.1:8080` with `auto_https off`.
- **UFW Firewall:** Locked down to **SSH (`22/tcp`) only** — inbound `80` and `443` are closed.

## 2. Telegram Login OIDC (on `admin.*`)

- **OIDC Provider:** `oauth.telegram.org` (Authorization Code + PKCE S256, scopes `openid profile phone`, verified against `/.well-known/jwks.json`). A Telegram-verified `phone_number` claim is required on every login.
- **Global Whitelist:** `/opt/apps/shared/telegram-admins.json` mounted read-only at `/etc/telegram-admins.json` (starts with `@thendLP` and phone `85570733994` globally; supports per-project `cambodia-overland` entries with `usernames`, `ids`, and `phones` normalized to international digits plus optional `ADMIN_TELEGRAM_IDS` / `ADMIN_TELEGRAM_USERNAMES` / `ADMIN_TELEGRAM_PHONES` in `.env`).
- **Phone sign-in & Admin Users:** the login card requires a Cambodian phone number and opens Telegram in a centered popup pointing straight at the QR-only authorization screen (`/auth/auth?...&force_qr=1`) so the QR code is shown immediately with no Telegram Desktop auto-open; the popup finishes on `/auth-popup.html` and notifies the opener to reload (falls back to full-page navigation if blocked). The first login verifies Telegram's phone claim and links the Telegram ID; later logins skip phone sharing and check only the linked Telegram ID (changing a user's phone resets the link). **Super admin** (`owner`) users manage other admins in **Admin → Admin Users** (name, Cambodian phone number, role `owner`/`admin`/`viewer`, active/disabled); admins edit content and use the console without managing users, viewers only view content read-only, roles are enforced live per request, and shared-whitelist entries stay protected super admins.
- **Sessions:** `HttpOnly; Secure; SameSite=Lax` `__Host-admin_session` cookie, 30-day TTL, IP-bound (`CF-Connecting-IP` IPv4 or IPv6 `/64`) in SQLite `admin_sessions`.
- **Callback Path (register in `@BotFather` → Bot Settings → Web Login → OpenID Connect):** `/api/admin/auth/telegram/callback` on `admin.cambodiaoverlandtravel.com`.
- **Cloudflare Access:** Remove/disable the Access application on `admin.cambodiaoverlandtravel.com` so Telegram OIDC callbacks reach `/api/admin/auth/telegram/callback`. Keep the Cloudflare Tunnel and Caddy `api.*` `/api/admin/*` 404 block intact.

## 3. Deploy & Backup Commands

- **Public frontend (Cloudflare):** `pnpm deploy:staging` / `pnpm deploy`
- **Backend + Admin UI (Netcup):** `bash scripts/deploy-netcup.sh`
- **Automated backups:** Daily at 03:15 UTC via `/etc/cron.d/cambodia-backups` (`VACUUM INTO`, 30-day retention) plus one-click download in **Admin → Dashboard → Download DB backup**.
