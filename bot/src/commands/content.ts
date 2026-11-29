/* ==================================================================
   CONTENT COMMANDS — live portfolio editing. Writes hit KV first
   (live on the site within seconds), then mirror to GitHub.
   ================================================================== */

import { getPortfolio, getByPath, parseValue, savePortfolio, setByPath } from "../content";
import type { BotContext } from "../types";
import { bold, code, escapeHtml } from "../types";

const TOP_KEYS_HINT =
  "profile, socials, pillSocials, navItems, heroPlate, heroIntro, marqueeItems, services, experience, ventures, skillGroups, sections";

function fmtValue(v: unknown): string {
  if (typeof v === "string") return v.length > 1200 ? v.slice(0, 1200) + " ..." : v;
  return JSON.stringify(v, null, 2)?.slice(0, 1500) ?? "undefined";
}

export async function cmdContent(ctx: BotContext): Promise<void> {
  const sub = ctx.args.trim().split(/\s+/)[0] ?? "";

  if (!sub) {
    await ctx.session.set({ flow: "content-edit", step: "await-path", data: {} });
    await ctx.tg.sendMessage(
      ctx.chatId,
      [
        bold("Live content editor"),
        "Anything you set here is live on the site within seconds; a GitHub mirror commit follows automatically.",
        "",
        `${bold("Top-level sections")}`,
        TOP_KEYS_HINT.split(", ").map((k) => `- ${code(k)}`).join("\n"),
        "",
        `${bold("Usage")}`,
        `${code("/content show <path>")} — show a value (e.g. /content show heroIntro.cta.status)`,
        `${code("/content keys <path>")} — list sub-keys of a path`,
        `${code("/content set <path> <value>")} — set a value (JSON or plain text)`,
        `Or just send ${code("/content set <path>")} and I will ask for the new value in the next message (multi-line supported).`,
      ].join("\n")
    );
    return;
  }

  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0];
  const path = parts[1] ?? "";

  if (op === "show") {
    const { data } = await getPortfolio(ctx.env);
    if (!path) {
      await ctx.tg.sendMessage(ctx.chatId, `Top-level sections:\n${TOP_KEYS_HINT.split(", ").map((k) => `- ${code(k)}`).join("\n")}`);
      return;
    }
    const v = getByPath(data, path);
    if (v === undefined) {
      await ctx.tg.sendMessage(ctx.chatId, `Nothing found at ${code(path)}.`);
      return;
    }
    await ctx.tg.sendMessage(ctx.chatId, `${bold(escapeHtml(path))}\n${escapeHtml(fmtValue(v))}`);
    return;
  }

  if (op === "keys") {
    const { data } = await getPortfolio(ctx.env);
    const v = getByPath(data, path);
    if (v === undefined || typeof v !== "object" || v === null) {
      await ctx.tg.sendMessage(ctx.chatId, `${code(path || "(root)")} is not an object or array.`);
      return;
    }
    const keys = Array.isArray(v)
      ? v.map((_, i) => String(i)).join(", ")
      : Object.keys(v as Record<string, unknown>).join(", ");
    await ctx.tg.sendMessage(ctx.chatId, `${bold(escapeHtml(path || "(root)"))}\n${escapeHtml(keys)}`);
    return;
  }

  if (op === "set") {
    const rest = ctx.args.trim().slice(op.length).trim();
    if (!rest) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/content set <path> <value>")}`);
      return;
    }
    const firstSpace = rest.indexOf(" ");
    if (firstSpace === -1) {
      // Path only: ask for the value in the next message.
      await ctx.session.set({ flow: "content-set", step: "await-value", data: { path } });
      await ctx.tg.sendMessage(
        ctx.chatId,
        `${bold("Editing")} ${code(escapeHtml(path))}\nCurrent value:\n${escapeHtml(fmtValue(getByPath((await getPortfolio(ctx.env)).data, path)))}\n\nSend the new value (plain text or JSON). Send /cancel to abort.`
      );
      return;
    }
    const valuePath = rest.slice(0, firstSpace);
    const rawValue = rest.slice(firstSpace + 1);
    await applyContentEdit(ctx, valuePath, parseValue(rawValue));
    return;
  }

  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/content show|keys|set")}.`);
}

export async function applyContentEdit(ctx: BotContext, path: string, value: unknown): Promise<void> {
  const { env, tg } = ctx;
  const { data } = await getPortfolio(env);
  if (getByPath(data, path) === undefined) {
    // Allow creating new keys only under existing objects.
    const parent = path.includes(".") ? getByPath(data, path.split(".").slice(0, -1).join(".")) : data;
    if (parent === undefined || typeof parent !== "object" || parent === null) {
      await tg.sendMessage(ctx.chatId, `Path ${code(path)} does not exist. Check ${code("/content keys")}.`);
      return;
    }
  }
  if (!setByPath(data, path, value)) {
    await tg.sendMessage(ctx.chatId, `Could not set ${code(path)}.`);
    return;
  }
  const res = await savePortfolio(env, data, `update ${path}`);
  const sync = res.syncOk ? "GitHub mirror committed." : "GitHub mirror queued (will retry automatically).";
  await tg.sendMessage(
    ctx.chatId,
    `${bold("Live update applied.")}\n${code(escapeHtml(path))} = ${escapeHtml(String(typeof value === "string" ? value.slice(0, 300) : JSON.stringify(value)))}\n\nThe site is serving the new value already. ${sync}`
  );
}
