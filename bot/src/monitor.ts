/* ==================================================================
   MONITOR — uptime checks for the live site and the personal app,
   reminder delivery, and the daily digest (9:00 Asia/Dhaka).
   Cron schedules (UTC): every 15 minutes (checks + reminders) and
   daily at 03:00 UTC = 09:00 Asia/Dhaka (digest).
   ================================================================== */

import { getPortfolio } from "./content";
import { ghRecentCommits } from "./github";
import type { Env } from "./types";
import { TelegramAPIAdapter, bold, code, escapeHtml } from "./types";

export const TARGETS = () => [
  { label: "Site", url: "https://mishu.dev" },
  { label: "App", url: "https://mishu.dev/app" },
];

export type CheckResult = { target: string; url: string; up: boolean; status: number | null; ms: number };

export async function checkTarget(url: string): Promise<{ up: boolean; status: number | null; ms: number }> {
  const started = Date.now();
  try {
    // cache: "no-store" — never trust the edge cache for health.
    const res = await fetch(url, { method: "GET", redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(10000) });
    const ms = Date.now() - started;
    const ok = res.status >= 200 && res.status < 400;
    return { up: ok, status: res.status, ms };
  } catch {
    return { up: false, status: null, ms: Date.now() - started };
  }
}

// Worker subrequests to the zone apex are routed through the custom-domain
// worker (mishu-site) instead of the classic zone route mishu.dev/app* ->
// mishu-app-worker, so a public-URL probe of the app from this worker sees
// the site's static 404 page, not the app. The service binding bypasses
// zone routing and the cache entirely: worker-to-worker, always the app.
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function checkTargetReliable(env: Env, url: string): Promise<{ up: boolean; status: number | null; ms: number }> {
  const probe = async (): Promise<{ up: boolean; status: number | null; ms: number }> => {
    if (env.APP && url === env.APP_URL) {
      const started = Date.now();
      try {
        const res = await env.APP.fetch(new Request(url, { method: "GET", redirect: "manual" }));
        const ms = Date.now() - started;
        const ok = res.status >= 200 && res.status < 400;
        return { up: ok, status: res.status, ms };
      } catch {
        return { up: false, status: null, ms: Date.now() - started };
      }
    }
    return checkTarget(url);
  };
  const first = await probe();
  if (first.up) return first;
  await sleep(2500);
  const second = await probe();
  return second.up ? second : first;
}

export async function runChecks(env: Env, tg: TelegramAPIAdapter): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  for (const t of TARGETS()) {
    const r = await checkTargetReliable(env, t.url);
    results.push({ target: t.label, url: t.url, ...r });
    await env.DB.prepare(
      "INSERT INTO uptime_checks (target, up, status_code, response_ms, checked_at) VALUES (?, ?, ?, ?, ?)"
    )
      .bind(t.label, r.up ? 1 : 0, r.status, r.ms, new Date().toISOString())
      .run();
    await env.DB.prepare(
      `INSERT INTO uptime_state (target, last_up, last_change_at, last_alert_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(target) DO UPDATE SET
         last_up = excluded.last_up,
         last_change_at = CASE WHEN uptime_state.last_up != excluded.last_up THEN excluded.last_change_at ELSE uptime_state.last_change_at END`
    )
      .bind(t.label, r.up ? 1 : 0, new Date().toISOString(), null)
      .run();
  }
  // Alert on state change (anti-flap: at most one alert per target per 30 min).
  for (const r of results) {
    const state = await env.DB.prepare("SELECT last_up, last_change_at, last_alert_at FROM uptime_state WHERE target = ?")
      .bind(r.target)
      .first<{ last_up: number; last_change_at: string; last_alert_at: string | null }>();
    if (!state) continue;
    const flipped = state.last_up !== (r.up ? 1 : 0);
    const lastAlert = state.last_alert_at ? Date.parse(state.last_alert_at) : 0;
    const suppressed = Date.now() - lastAlert < 30 * 60 * 1000;
    if (flipped && !suppressed) {
      const ownerId = await env.KV.get("config:owner");
      if (ownerId) {
        const heading = r.up ? "RECOVERED" : "DOWN";
        await tg.sendMessage(
          Number(ownerId),
          `${bold(`Alert: ${r.target} ${heading}`)}\nURL: ${code(r.url)}\nHTTP: ${r.status ?? "no response"}\nTime: ${new Date().toISOString()} (UTC)`
        );
        await env.DB.prepare("UPDATE uptime_state SET last_alert_at = ?, last_up = ? WHERE target = ?")
          .bind(new Date().toISOString(), r.up ? 1 : 0, r.target)
          .run();
      }
    }
  }
  return results;
}

export async function deliverReminders(env: Env, tg: TelegramAPIAdapter): Promise<number> {
  const now = new Date().toISOString();
  const due = await env.DB.prepare("SELECT id, chat_id, body FROM reminders WHERE delivered = 0 AND remind_at <= ?")
    .bind(now)
    .all<{ id: number; chat_id: number; body: string }>();
  let sent = 0;
  for (const r of due.results ?? []) {
    await tg.sendMessage(r.chat_id, `${bold("Reminder")}\n${escapeHtml(r.body)}\n\n(id ${r.id}, /remind list)`);
    await env.DB.prepare("UPDATE reminders SET delivered = 1 WHERE id = ?").bind(r.id).run();
    sent++;
  }
  return sent;
}

/* ----------------------------- digest ----------------------------- */

async function uptimeStats(env: Env): Promise<{ checks: number; upPct: number; avgMs: number }> {
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS n, AVG(up) AS upAvg, AVG(response_ms) AS msAvg
     FROM uptime_checks WHERE checked_at >= ?`
  )
    .bind(since)
    .first<{ n: number; upAvg: number | null; msAvg: number | null }>();
  return {
    checks: row?.n ?? 0,
    upPct: row?.upAvg != null ? Math.round(row.upAvg * 1000) / 10 : 100,
    avgMs: row?.msAvg != null ? Math.round(row.msAvg) : 0,
  };
}

export async function dailyDigest(env: Env, tg: TelegramAPIAdapter): Promise<void> {
  const ownerId = await env.KV.get("config:owner");
  if (!ownerId) return;
  const chatId = Number(ownerId);

  const site = await checkTargetReliable(env, env.SITE_URL);
  const app = await checkTargetReliable(env, env.APP_URL);
  const up = await uptimeStats(env);
  const meta = (await getPortfolio(env)).meta;
  const commits = await ghRecentCommits(env, 1);
  const counts = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS c FROM notes").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS c FROM bookmarks").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS c FROM reminders WHERE delivered = 0").first<{ c: number }>(),
  ]);
  const dueToday = await env.DB.prepare(
    "SELECT body, remind_at FROM reminders WHERE delivered = 0 AND remind_at <= datetime('now', '+24 hours') ORDER BY remind_at LIMIT 5"
  ).all<{ body: string; remind_at: string }>();

  const lines: string[] = [];
  lines.push(bold("Daily status report"));
  lines.push(new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }) + " (Asia/Dhaka)");
  lines.push("");
  lines.push(`${bold("Availability (24h)")}: ${up.upPct}% over ${up.checks} checks, avg ${up.avgMs} ms`);
  lines.push(
    `Site: ${site.up ? "UP" : "DOWN"} (${site.status ?? "-"}, ${site.ms} ms) — ${env.SITE_URL}`
  );
  lines.push(
    `App: ${app.up ? "UP" : "DOWN"} (${app.status ?? "-"}, ${app.ms} ms) — ${env.APP_URL}`
  );
  lines.push("");
  lines.push(
    `${bold("Live content")}: ${meta.updatedAt ? meta.updatedAt.replace("T", " ").slice(0, 16) + " UTC" : "no live edits yet"}${meta.syncPending ? " — GitHub sync pending" : ""}`
  );
  if (commits[0]) lines.push(`${bold("Latest commit")}: ${code(commits[0].sha)} ${escapeHtml(commits[0].message)}`);
  lines.push("");
  lines.push(
    `${bold("Personal data")}: ${counts[0]?.c ?? 0} notes, ${counts[1]?.c ?? 0} bookmarks, ${counts[2]?.c ?? 0} pending reminders`
  );
  if (dueToday.results?.length) {
    lines.push("");
    lines.push(bold("Due within 24h"));
    for (const r of dueToday.results) lines.push(`- ${r.remind_at.slice(0, 16).replace("T", " ")} — ${escapeHtml(r.body)}`);
  }
  lines.push("");
  lines.push("Full control: /help — web panel: /dashboard");

  await tg.sendMessage(chatId, lines.join("\n"));
}
