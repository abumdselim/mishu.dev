/* ==================================================================
   MEDIA + BACKUP COMMANDS — /files and /backup.
   ================================================================== */

import { backupsSummary, listBackups, restoreBackup, runBackup } from "../backup";
import { listMedia, mediaSummary } from "../media";
import type { BotContext } from "../types";
import { code, bold } from "../types";

export async function cmdFiles(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    const prefix = parts.slice(1).join(" ");
    const keys = await listMedia(ctx.env, prefix ? `media/${prefix}` : "media/", 15);
    await ctx.tg.sendMessage(ctx.chatId, mediaSummary(keys));
    return;
  }

  if (op === "url") {
    const key = parts.slice(1).join(" ");
    if (!key) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/files url <key>")}`);
      return;
    }
    await ctx.tg.sendMessage(ctx.chatId, `${ctx.env.BOT_URL}/media/${key}`);
    return;
  }

  if (op === "delete") {
    const key = parts.slice(1).join(" ");
    if (!key) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/files delete <key>")}`);
      return;
    }
    const obj = await ctx.env.MEDIA.get(key);
    if (!obj) {
      await ctx.tg.sendMessage(ctx.chatId, "No such object.");
      return;
    }
    await ctx.env.MEDIA.delete(key);
    await ctx.tg.sendMessage(ctx.chatId, `Deleted ${code(key)}.`);
    return;
  }

  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/files list|url|delete")}. Sending any photo or document archives it automatically.`);
}

export async function cmdBackup(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    await ctx.tg.sendMessage(ctx.chatId, backupsSummary(await listBackups(ctx.env)));
    return;
  }
  if (op === "now") {
    await runBackup(ctx.env, ctx.tg, ctx.chatId);
    return;
  }
  if (op === "restore") {
    const stamp = parts.slice(1).join(" ");
    if (!stamp) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/backup restore <timestamp>")} (see /backup list)`);
      return;
    }
    await ctx.session.set({ flow: "confirm-restore", step: "await-confirm", data: { key: stamp } });
    await ctx.tg.sendMessage(
      ctx.chatId,
      `${bold("Confirm restore")}\nThis overwrites live content (portfolio, posts) and personal data with the snapshot ${code(stamp)}. Reply ${code("YES")} to proceed or /cancel.`
    );
    return;
  }
  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/backup now|list|restore")}.`);
}

export async function confirmRestore(ctx: BotContext): Promise<void> {
  const sess = await ctx.session.get();
  const key = String((sess.data ?? {}).key ?? "");
  await ctx.session.clear();
  // Accept both the bare timestamp and the full key.
  const fullKey = key.startsWith("backups/") ? key : `backups/${key}${key.endsWith(".json") ? "" : ".json"}`;
  await restoreBackup(ctx.env, fullKey, ctx.tg, ctx.chatId);
}
