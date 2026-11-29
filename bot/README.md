# mishu-bot

The personal control bot for mishu.dev — a Cloudflare Worker that turns Telegram
into a full control panel for the portfolio site, the personal app and your own
private workspace. Private by design: exactly one registered owner, everything
else is ignored.

## What it controls

| Area | Commands | Mechanism |
| --- | --- | --- |
| Live content | `/content show/keys/set`, `/posts list/show/new/set/blocks/delete` | KV first (live in seconds), GitHub mirror commit follows |
| Builds | `/deploy`, `/builds` | Build-trigger commit on main, Cloudflare auto-build |
| Monitoring | `/monitor run/status`, cron alerts | Worker cron every 15 min + daily 09:00 (Asia/Dhaka) digest |
| Media | send any photo/document, `/files list/url/delete` | Auto-archive to R2 `mishu-media`, served at `/media/*` |
| Backups | `/backup now/list/restore` | Snapshot JSON into R2 |
| Personal | `/notes`, `/bookmarks`, `/remind` | D1 `mishu-bot-db` (tables preserved from v2) |
| Personal app | `/app` + the menu button | Health + `mishu-app-db` stats, and the Mishu Diary mini app (see below) |
| Web panel | `/dashboard` | bot.mishu.dev/dashboard behind Cloudflare Access |
| AI | `/ai <prompt>` | Activates once `AI_API_TOKEN` secret is set |

## The live-direct path (no GitHub dependency)

```
Telegram edit
  -> bot reads base content (KV, fallback GitHub)
  -> applies edit
  -> writes KV live:portfolio / live:posts / live:meta   (site serves it NOW)
  -> mirrors content/*.json to GitHub                    (best effort, queued retry)
  -> Cloudflare build bakes it into the static export    (SEO + permanence)
```

The site worker (`site-worker/index.ts` at the repo root) serves
`/api/live-content` from the same KV namespace; `src/components/live-content.tsx`
overlays it onto every section on mount. If the bot or GitHub is down, the site
keeps serving its last-known content without interruption.

## Telegram Mini App — Mishu Diary

The chat menu button (and `/app`) opens **https://bot.mishu.dev/app** inside
Telegram: a private, mobile-first personal app. Two security layers protect
it:

1. **Telegram identity** — the page sends the signed `initData` blob to
   `/api/app/*`, the worker verifies the HMAC per the Telegram Web App spec
   (secret = `HMAC("WebAppData", bot_token)`, data-check-string from decoded
   fields), checks freshness (24 h) and gates everything to the single
   registered owner.
2. **Passcode** — the same passcode as the full app (mishu.dev/app). The
   worker verifies it against the PBKDF2 hash in `AppSettings.pinHash`
   (format `pbkdf2$<iter>$<b64 salt>$<b64 hash>`, PRF and salt handling
   auto-detected) without ever storing or seeing the passcode. A successful
   unlock issues an 8-hour HMAC token (header `X-App-Unlock`, kept in
   `sessionStorage`) bound to the owner id AND to the current pinHash —
   changing the passcode revokes every issued token. Wrong attempts are
   rate limited in KV (5 per 15 minutes). Outside Telegram the app stays
   closed even with the passcode: the signed owner identity is required
   first.

Tabs and their data planes:

| Tab | Storage | Shared with |
| --- | --- | --- |
| Diary (entries: title, body, mood 0-5, tags, pin) | `mishu-app-db` `Entry` | The full app at mishu.dev/app |
| Money (expenses, month total) | `mishu-app-db` `Expense` | The full app |
| Reminders | `mishu-bot-db` `reminders` | Delivered by the bot cron as Telegram messages |
| Notes, Links (bookmarks) | `mishu-bot-db` | `/notes`, `/bookmarks` commands |
| Status (site/app health, live content meta, R2 media, shortcuts) | — | — |

The app health probe uses a **service binding** to `mishu-app-worker`: a
public-URL subrequest to `mishu.dev/app` from this worker would be routed
through the zone's custom-domain worker (`mishu-site`) and see its static 404
page instead of the app — external visitors are unaffected by this quirk.

## Commands reference

Run `/help` in the bot for the always-current list. Menu language is English,
emoji-free by design.

## Deploy

```bash
cd bot
npm install
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npm run deploy
```

Cron triggers are configured in `wrangler.jsonc` (`*/15 * * * *` checks and
`0 3 * * *` digest = 09:00 Asia/Dhaka). The public surface is locked to
`bot.mishu.dev` (`workers_dev` and `preview_urls` are off).

## Secrets (wrangler secret put -c wrangler.jsonc)

| Name | Purpose |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Bot API token |
| `TELEGRAM_WEBHOOK_SECRET` | Header check on every webhook call |
| `GITHUB_TOKEN` | Content mirror commits and build triggers |
| `OWNER_CLAIM_CODE` | `/claim` recovery code |
| `CF_API_TOKEN` | Optional, read-only account token |
| `AI_API_TOKEN` | Optional, enables `/ai` (OpenAI-compatible) |
| `APP_PASSCODE` | Optional, mini app passcode fallback when the full app has no pin set |

## Web dashboard auth

1. **Cloudflare Access** (primary): org `abumdselim.cloudflareaccess.com`,
   app `Mishu Control Panel` on `bot.mishu.dev/dashboard`, One-time PIN allow
   policy for the two owner emails. The worker trusts the edge JWT assertion.
2. **Telegram magic link** (break-glass): `/dashboard` in the bot issues a
   signed, single-use, 10-minute link that sets a 1-hour session cookie.

## Local development

```bash
cp .dev.vars.example .dev.vars   # fill in real values
npm run dev
```

`.dev.vars` is git-ignored. For a webhook loop in dev, use `wrangler dev --test-secret`.
