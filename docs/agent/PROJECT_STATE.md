# PROJECT STATE — mishu.dev

> Living baseline for future agent sessions. Update at the end of every session (charter §19: undocumented = unfinished).
> Last updated: 2026-12-08 (sessions: navbar-butter-polish, hero-three-act-philosophical)

## Product

mishu.dev — personal portfolio/ledger of Mishu (Abu Md Selim), founder & CTO of Intactic. Dark-only, flat, loud "engineering ledger" design; Poppins + IBM Plex Mono; accents flame #ff6b00 / sun #ffd60a / volt #4d9fff. One repo, three deployables:

1. **Site** (Next.js 16 static export, CF Worker `mishu-site`, mishu.dev + www) — `src/`, `content/`, `public/`, `site-worker/index.ts` (serves `/api/live-content` from KV).
2. **Bot** (Worker `mishu-bot`, bot.mishu.dev) — Telegram control bot + web dashboard + Mini App; KV-first live content with GitHub mirror; R2 media; D1 x2; cron.
3. **Mini App** (`/app` on the bot worker) — Telegram Web App, double-gated (initData HMAC + PBKDF2 passcode).

## Architecture facts (verified)

- Content flow: Telegram edit -> KV (`live:portfolio`/`live:posts`/`live:meta`) -> site worker `/api/live-content` -> `live-content.tsx` overlay; GitHub mirror commits queued+retried; rebuilds bake the JSON.
- Site routes: `/` (sections incl. vision/worklog/chapters/collaborate), `/blog`, `/blog/[slug]` x4, `/chapters/[slug]` x5. Live overlay per-section guarded fallbacks (see worklog `cloudflare-deploy-live-check`).
- Bot: single-owner gate (KV `config:owner` + `/claim`), dashboard auth (Access JWT or single-use magic link -> 1h cookie).
- Deploys: `wrangler deploy` with founder token, or Workers Builds (git auto-deploy NOT firing — connect repo in dashboard if wanted). Bot `/deploy` triggers build-trigger commit.
- npm audit clean (root + bot). tsc: bot/ has pre-existing errors (ignoreBuildErrors ships them); src clean.

## THE NAVBAR (post 2026-12-08 rewrite) — read before touching

The morphing capsule has THREE width regimes. Do not collapse them:

1. **OPEN**: framer spring, numeric target `panelW` = `min(vw-32, 1020|560, vw-48|32)`.
2. **CLOSING**: framer spring, numeric target `closeTarget` (natural width snapshotted at openMenu).
3. **REST**: `released=true` -> capsule `key` flips "morph"->"rest" -> clean remount, NO width key in animate, NO inline width -> **CSS `w-fit` owns the pill** (name tuck shrinks it live, fonts recompute free).

Hard-won proof (five failed strategies documented in worklog `navbar-butter-polish`): framer-motion never lets go of a width it once animated — any release left inside the same motion component re-triggers its natural-size animation and re-pins the inline width. Release MUST be a remount. Also: onExitComplete fires with the panel still in the DOM — never measure natural width there; the measure effect (guarded by openRef) runs on `[compactName, released]` instead.

Motion system: springs are critically-damped (damping = 2*sqrt(stiffness)); name tuck = spring 400/40; the only fixed curve left is the scrim fade (SHEET). Focus hand-off effect depends on `[open, released]` (targets the fresh menu button post-remount).

Motion system: springs are critically-damped (damping = 2*sqrt(stiffness)); name tuck = spring 400/40; the only fixed curve left is the scrim fade (SHEET). Focus hand-off effect depends on `[open, released]` (targets the fresh menu button post-remount).

## THE HERO (post 2026-12-08 three-act rewrite) — read before touching

Three-act identity sequence on a #020202 hero-local stage (page stays #050505). Act I: "I'm" + personas one at a time ("a bad guy" lowercase = the wink, rendered text-outline); Act II: "I'm" + mono "A SELF DECLARED" connector + flame-orange cycling titles; Act III: everything dissolves to the absolutely-centered finale "I'm the one who knocks!" — the resting state. One timeline effect drives all acts; every swap is AnimatePresence mode="wait".

Rules that keep it smooth (all measured):
- The h1 owns a measured min-height (min-h 9.5rem / md:14rem) covering the tallest act (wrapped 2-line persona on mobile, 3-line Act II on desktop); the finale centers absolutely inside that box; the subline is NEVER unmounted — in Act III it only fades to opacity 0. Ledger-row Y spread across the whole choreography: 2px at 1440 and 390 (was 77px before these rules).
- personas/titles/finale live in portfolio.json heroIntro with build-time fallbacks (live KV payloads predate the fields — the vision-section pattern). The bot schema must pass these fields through on the next content sync, or fallback keeps build-time values by design.
- Reduced motion runs the SAME timeline with fade-only branches (`reduce ?` in the JSX). Never early-return the timeline effect on reduce — that bug froze the hero on persona #1 forever (caught in verification, fixed).

## Known issues (from takeover Start Report, ranked)

- HIGH: `theme-toggle.tsx` dead (dark-only site); ~36 unused shadcn `ui/` components; `StatusBarSync` dead light branch.
- MEDIUM: `ignoreBuildErrors: true` ships bot/ tsc errors; package.json name still scaffold; prisma schema appears unused.
- LOW: `db/custom.db` committed; `download/`+`upload/` scratch dirs in repo; `examples/` is preview-era.

## Conventions

- Comments explain WHY (motion rationale, layout ownership, iOS quirks). Keep that bar.
- English, emoji-free in UI; Bengali fine in chat.
- Bot output English, no emoji. Site sections all have build-time fallbacks — keep guarding live-overlay fields.
- Worklog entry per session at the end; update this file in the same commit.
