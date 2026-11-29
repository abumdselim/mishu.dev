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
| Personal app | `/app` | `mishu-app-worker` health + `mishu-app-db` stats |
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
