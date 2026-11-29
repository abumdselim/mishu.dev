/* ==================================================================
   SITE COMMANDS — deploy (rebuild trigger), builds (commit log),
   monitor (uptime controls and history).
   ================================================================== */

import { flushSyncQueue } from "../content";
import { ghRecentCommits, ghTriggerRebuild } from "../github";
import { TARGETS, checkTarget, runChecks } from "../monitor";
import type { BotContext } from "../types";
import { bold, code, escapeHtml } from "../types";

export async function cmdDeploy(ctx: BotContext): Promise<void> {
  const { tg } = ctx;
  if (ctx.args.trim() !== "confirm") {
    await tg.sendMessage(
      ctx.chatId,
      `${bold("Rebuild trigger")}\nThis commits a build-trigger file to ${code(ctx.env.GITHUB_REPO)} which starts a production build of the site (about 2 to 3 minutes).\n\nSend ${code("/deploy confirm")} to proceed.`
    );
    return;
  }
  await tg.sendMessage(ctx.chatId, "Triggering production rebuild...");
  const res = await ghTriggerRebuild(ctx.env);
  if (res.ok) {
    await tg.sendMessage(
      ctx.chatId,
      `${bold("Rebuild queued.")}\nCommit ${code(res.sha ?? "")} is on ${code(ctx.env.GITHUB_BRANCH)}. Cloudflare will build and deploy automatically. Live content does not wait for this: current edits are already live.`
    );
  } else {
    await tg.sendMessage(ctx.chatId, `${bold("Rebuild trigger failed.")}\n${code(res.error ?? "unknown error")}`);
  }
}

export async function cmdBuilds(ctx: BotContext): Promise<void> {
  const commits = await ghRecentCommits(ctx.env, 6);
  if (!commits.length) {
    await ctx.tg.sendMessage(ctx.chatId, "Could not read recent commits from GitHub.");
    return;
  }
  const lines = commits.map((c) => `${code(c.sha)} ${escapeHtml(c.message)}\n      ${escapeHtml(c.author)}, ${c.date.slice(0, 16).replace("T", " ")} UTC`);
  await ctx.tg.sendMessage(
    ctx.chatId,
    `${bold("Recent commits")}\n${lines.join("\n")}\n\nCloudflare builds on every push to ${code(ctx.env.GITHUB_BRANCH)}. Check ${code("/deploy")} to force a rebuild.`
  );
}

export async function cmdMonitor(ctx: BotContext): Promise<void> {
  const sub = ctx.args.trim().split(/\s+/)[0] ?? "";
  const { env, tg } = ctx;

  if (sub === "run") {
    const results = await runChecks(env, ctx.tg);
    const lines = results.map((r) => `${bold(r.target)} ${r.up ? "UP" : "DOWN"} — ${r.status ?? "-"}, ${r.ms} ms`);
    await tg.sendMessage(ctx.chatId, `${bold("Checks complete")}\n${lines.join("\n")}`);
    return;
  }

  const rows = await env.DB.prepare(
    `SELECT target,
            SUM(up) AS upCount,
            COUNT(*) AS total,
            AVG(response_ms) AS avgMs
     FROM uptime_checks
     WHERE checked_at >= ?
     GROUP BY target`,
  )
    .bind(new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .all<{ target: string; upCount: number; total: number; avgMs: number }>();

  const state = await env.DB.prepare("SELECT target, last_up, last_change_at FROM uptime_state").all<{
    target: string;
    last_up: number;
    last_change_at: string;
  }>();

  const stateMap = new Map(state.results?.map((s) => [s.target, s]));
  const lines = (rows.results ?? []).map((r) => {
    const st = stateMap.get(r.target);
    const pct = r.total ? Math.round((r.upCount / r.total) * 100) : 0;
    return `${bold(r.target)}: ${st?.last_up ? "UP" : "DOWN"} since ${st?.last_change_at?.slice(0, 16).replace("T", " ") ?? "-"} UTC — ${pct}% over 24h, avg ${Math.round(r.avgMs)} ms`;
  });

  await tg.sendMessage(
    ctx.chatId,
    [
      bold("Uptime monitoring"),
      `Targets: ${TARGETS().map((t) => t.url).join(", ")}`,
      `Schedule: every 15 minutes, instant down/recovery alerts, daily report at 09:00 Asia/Dhaka.`,
      "",
      lines.join("\n") || "No checks recorded yet. Run /monitor run for an immediate check.",
    ].join("\n")
  );
}

export async function cmdSync(ctx: BotContext): Promise<void> {
  const res = await flushSyncQueue(ctx.env);
  if (res.flushed === 0 && res.remaining === 0) {
    await ctx.tg.sendMessage(ctx.chatId, "GitHub sync queue is empty. Everything is in sync.");
  } else if (res.remaining > 0) {
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Sync partially failed.")}\nFlushed ${res.flushed}, remaining ${res.remaining}. Will retry on the next content operation.`);
  } else {
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Sync flushed.")}\n${res.flushed} queued change(s) committed to GitHub.`);
  }
}
