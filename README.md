# mishu.dev

The personal site, the personal control bot and the glue between them — one repo.

## Layout

| Path | What it is |
| --- | --- |
| `src/`, `content/`, `public/` | Next.js 16 static-export portfolio (deployed as Worker `mishu-site` with custom domains mishu.dev + www) |
| `site-worker/index.ts` | Site worker script: serves `/api/live-content` from KV next to the static assets |
| `bot/` | Worker `mishu-bot` (bot.mishu.dev): Telegram control bot, web panel, monitoring — see [bot/README.md](bot/README.md) |
| `content/portfolio.json`, `content/blog-posts.json` | Site content. The bot keeps the live KV copy and this repo copy in sync |
| `wrangler.jsonc` | Site worker config (assets + LIVE_KV binding + `/api/*` runs worker first) |

## How content flows

Telegram (`@the1dererbot`) edits write into KV and appear on the site within
seconds — no rebuild, no GitHub dependency. The same values are committed to
`content/*.json` (version history) and picked up by the automatic Cloudflare
build. Full details in [bot/README.md](bot/README.md).

## Local development

```bash
npm install
npm run dev              # site on :3000
CF_EXPORT=1 npm run build:cf   # static export into out/
```

Deploy commands:

```bash
npx wrangler deploy                       # site (build included)
npm --prefix bot run deploy               # bot worker
```
