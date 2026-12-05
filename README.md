# Wera Admin

[![CI](https://github.com/wera-jobs/wera-admin/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/wera-jobs/wera-admin/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/wera-jobs/wera-admin/badges/coverage.json)](https://github.com/wera-jobs/wera-admin/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
[![License: proprietary](https://img.shields.io/badge/license-proprietary-lightgrey)](LICENSE)

Private admin console for [Wera](https://github.com/wera-jobs/Wera). Talks only to `/api/admin/*` using an admin browser session, with every change recorded in an audit log. User-facing pages live in [Wera-Frontend](https://github.com/wera-jobs/Wera-Frontend).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/architecture-dark.svg">
  <img alt="Wera Admin architecture: your browser reaches wera-admin (nginx on 127.0.0.1, no public port) through an SSH tunnel; it calls the API admin routes, which check the admin role on every call; PostgreSQL records every change in an audit log" src="docs/architecture.svg">
</picture>

## What it does

- **Overview:** Live user counts, open/new jobs, pending scores, monthly AI spend (with cap warnings on every page), last pipeline run, email status, and a **Needs attention** queue. Auto-refreshes every 30s.
- **Users:** Search and filter accounts, edit name or monthly AI budget, toggle admin role, sign out everywhere, or delete with email confirmation.
- **Runs & AI usage:** Pipeline history, manual **Run now** trigger, daily token/cost charts, cache hit rate, and per-user spend.
- **Traffic & Companies:** Cookieless site traffic metrics and per-company fetch health (failures first).
- **Reports & Community:** Review extension problem reports and moderate community posts/comments (publish, hide, delete).
- **Email & Audit log:** Preview templates (HTML/text, desktop/mobile), send test emails, inspect the outbox, and review all admin actions.
- **Alerts:** The server checks the service every 5 minutes (errors, spend, runs, backups, live test, email, reports, the public site). Open problems show on the Overview and the Alerts page, and go to your phone by Web Push or an ntfy topic.
- **Sign-in:** A Wera admin account, then a code from an authenticator app every 12 hours. A lost phone: `docker exec wera-api /app/wera users mfa-reset --email you@example.com`.

## Run it

Grant admin access on the server:

```sh
docker exec wera-api /app/wera users admin --email you@example.com
```

Local development (against a Wera API on `:8080`, or set `WERA_API`):

```sh
npm install
npm run dev         # http://localhost:5175
```

Quality checks:

```sh
npm run lint && npm run typecheck && npm test
```

## Deploy

Built as `wera-admin` from `../wera/docker-compose.yml` on port `3001`. On the LAN, nginx answers private networks only (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, localhost).

**From anywhere:** `admin.wera-jobs.com` reaches the same container through the Cloudflare tunnel, behind Cloudflare Access. nginx refuses requests for that host without Access's token, and the API verifies the token (`ADMIN_ACCESS_TEAM`, `ADMIN_ACCESS_AUD` in Wera's `.env`). Setup in the Cloudflare dashboard:

1. Zero Trust, Networks, Tunnels, `wera`, Public hostnames: add `admin.wera-jobs.com` to `http://wera-admin:80`.
2. Zero Trust, Access, Applications: a self-hosted app for `admin.wera-jobs.com`, a policy allowing only your email, session 24 h. Copy its Application Audience (AUD) tag into `ADMIN_ACCESS_AUD`, and your team domain (`<team>.cloudflareaccess.com`) into `ADMIN_ACCESS_TEAM`.
3. In the same app, a **Bypass** policy for the path `/.well-known/assetlinks.json`, so Android can check the app link.

## Android app

A Trusted Web Activity (`android/`, made with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap)) that opens `admin.wera-jobs.com` full screen, with alerts as Android notifications.

- **Install:** download `wera-admin-<version>.apk` from the latest [release](https://github.com/wera-jobs/wera-admin/releases) on the phone, open it, and allow "Install unknown apps" for the browser when asked. Chrome must be installed. On first open, allow notifications, sign in, then Alerts, "Get alerts on this device".
- **Update:** install the newer APK over the old one; sign-in and settings stay.
- **Remove:** long-press the icon, App info, Uninstall.

The release workflow signs the APK with the key in the `WERA_ADMIN_KEYSTORE_B64` and `WERA_ADMIN_KEYSTORE_PASSWORD` secrets. The key's SHA-256 is in `public/.well-known/assetlinks.json`; a different key means the app opens with a browser bar and cannot update the installed one, so keep the offline copy safe.

Build locally (JDK 17 and the Android SDK):

```sh
cd android && ./gradlew assembleRelease -PversionName=0.7.0 -PversionCode=7000
```

## Stack

React 19, TypeScript 6 (strict), Vite 8, Tailwind CSS 4, TanStack Query, React Router, Recharts, Vitest, Testing Library.

Commits follow [Conventional Commits](https://www.conventionalcommits.org); [release-please](https://github.com/googleapis/release-please) cuts releases and publishes `ghcr.io/wera-jobs/wera-admin`.

## License

Copyright (c) 2026 Wera. All rights reserved. This code is proprietary: it is visible here, but that grants no right to use, copy, modify or distribute it (see [LICENSE](LICENSE)). The Wera name and logo are trademarks of Wera. Third-party packages keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); regenerate it with `node scripts/third-party-notices.mjs` after changing dependencies.
