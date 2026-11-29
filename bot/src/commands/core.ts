/* ==================================================================
   CORE COMMANDS — start, claim, help, id, status.
   All bot output is English and emoji-free by design.
   ================================================================== */

import { claimOwner, isOwner, ownerId, setOwnerId } from "../auth";
import { getPortfolio } from "../content";
import { checkTargetReliable as checkTarget } from "../monitor";
import type { BotContext } from "../types";
import { bold, code, escapeHtml } from "../types";
import { commandList } from "../registry";

export async function cmdStart(ctx: BotContext): Promise<void> {
  const { env, tg, from } = ctx;

  if (ctx.isOwner) {
    await tg.sendMessage(
      ctx.chatId,
      `${bold("Welcome back.")}\nYou are the registered owner of this bot.\nType ${code("/help")} for the full command reference, or ${code("/status")} for a live overview.`
    );
    return;
  }

  const existing = await ownerId(env);
  if (!existing) {
    // First contact after provisioning: register this account as owner.
    await setOwnerId(env, from.id);
    await tg.sendMessage(
      ctx.chatId,
      `${bold("Ownership registered.")}\nYour Telegram ID ${code(String(from.id))} is now the owner of this bot.\nType ${code("/help")} to see everything this bot controls.`
    );
    return;
  }

  await tg.sendMessage(
    ctx.chatId,
    `${bold("This is a private bot.")}\nIf you are the owner, send ${code("/claim <code>")} with the owner claim code to register this account.`
  );
}

export async function cmdClaim(ctx: BotContext): Promise<void> {
  const { env, tg } = ctx;
  if (!ctx.args.trim()) {
    await tg.sendMessage(ctx.chatId, `Usage: ${code("/claim <owner claim code>")}`);
    return;
  }
  const res = await claimOwner(env, ctx.from.id, ctx.args.trim());
  if (res === "ok") {
    await tg.sendMessage(ctx.chatId, `${bold("Ownership registered.")}\nYou are now the owner. Type ${code("/help")}.`);
  } else {
    await tg.sendMessage(ctx.chatId, "Invalid claim code.");
  }
}

export async function cmdId(ctx: BotContext): Promise<void> {
  const role = ctx.isOwner ? "owner" : (await ownerId(ctx.env)) ? "unauthorized" : "unregistered";
  const handle = ctx.from.username ? `@${ctx.from.username}` : ctx.from.first_name ?? "unknown";
  await ctx.tg.sendMessage(
    ctx.chatId,
    `${bold("Your identity")}\nID: ${code(String(ctx.from.id))}\nHandle: ${code(escapeHtml(handle))}\nRole: ${code(role)}`
  );
}

export async function cmdHelp(ctx: BotContext): Promise<void> {
  const lines = commandList()
    .filter((c) => !c.hidden)
    .map((c) => `${code("/" + c.name)} — ${c.description}`);
  await ctx.tg.sendMessage(
    ctx.chatId,
    `${bold("Command reference")}\n\n${lines.join("\n")}\n\n${bold("Notes")}\n- Content edits go live on ${escapeHtml(ctx.env.SITE_URL)} within seconds (no rebuild needed).\n- Every edit is also committed to GitHub as version history.\n- Send any photo or document to archive it to R2 automatically.\n- The menu button above the input field opens Mishu Diary, the private in-Telegram app (${escapeHtml(ctx.env.BOT_URL + "/app")}).`
  );
}

export async function cmdStatus(ctx: BotContext): Promise<void> {
  const { env, tg } = ctx;
  const site = await checkTarget(env, env.SITE_URL);
  const app = await checkTarget(env, env.APP_URL);
  const { meta } = await getPortfolio(env);
  const pendingSync = meta.syncPending ? " pending" : "";

  await tg.sendMessage(
    ctx.chatId,
    [
      bold("Status overview"),
      "",
      `${bold("Site")} ${site.up ? "UP" : "DOWN"} — ${site.status ?? "no response"}, ${site.ms} ms`,
      `${code(env.SITE_URL)}`,
      `${bold("App")} ${app.up ? "UP" : "DOWN"} — ${app.status ?? "no response"}, ${app.ms} ms`,
      `${code(env.APP_URL)}`,
      "",
      `${bold("Live content")}: ${meta.updatedAt ? meta.updatedAt.replace("T", " ").slice(0, 16) + " UTC" : "no live edits yet"}${pendingSync}`,
      `${bold("Monitoring")}: every 15 min, daily report at 09:00 Asia/Dhaka`,
      `${bold("Bot")}: v${env.BOT_VERSION}`,
    ].join("\n")
  );
}

export async function cmdPing(ctx: BotContext): Promise<void> {
  const t0 = Date.now();
  const up = await isOwner(ctx.env, ctx.from.id);
  await ctx.tg.sendMessage(
    ctx.chatId,
    `Pong. Round-trip ${Date.now() - t0} ms. Owner check: ${up ? "confirmed" : "failed"}.`
  );
}
