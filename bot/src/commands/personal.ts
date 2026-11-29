/* ==================================================================
   PERSONAL COMMANDS — notes, bookmarks, reminders. Data lives in D1
   (mishu-bot-db), preserved from the previous bot generation.
   ================================================================== */

import type { BotContext, Env } from "../types";
import { bold, code, escapeHtml } from "../types";

/* ------------------------------- notes ------------------------------- */

export async function cmdNotes(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    const rows = await ctx.env.DB.prepare("SELECT id, body, created_at FROM notes ORDER BY id DESC LIMIT 15").all<{
      id: number;
      body: string;
      created_at: string;
    }>();
    if (!rows.results?.length) {
      await ctx.tg.sendMessage(ctx.chatId, `No notes yet. Add one with ${code("/notes add <text>")}.`);
      return;
    }
    const lines = rows.results.map((r) => `${code(String(r.id))} ${escapeHtml(r.body.length > 90 ? r.body.slice(0, 90) + "..." : r.body)}`);
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Recent notes")}\n${lines.join("\n")}\n\n${code("/notes find <query>")} to search, ${code("/notes del <id>")} to delete.`);
    return;
  }
  if (op === "add") {
    const body = ctx.args.trim().slice(op.length).trim();
    if (!body) {
      await ctx.session.set({ flow: "note-add", step: "await-text", data: {} });
      await ctx.tg.sendMessage(ctx.chatId, "Send the note text (or /cancel).");
      return;
    }
    await ctx.env.DB.prepare("INSERT INTO notes (body, created_at) VALUES (?, ?)")
      .bind(body, new Date().toISOString())
      .run();
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Note saved.")}\n${code("/notes list")}`);
    return;
  }
  if (op === "find") {
    const q = `%${ctx.args.trim().slice(op.length).trim()}%`;
    if (!q || q === "%%") {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/notes find <query>")}`);
      return;
    }
    const rows = await ctx.env.DB.prepare("SELECT id, body FROM notes WHERE body LIKE ? ORDER BY id DESC LIMIT 10")
      .bind(q)
      .all<{ id: number; body: string }>();
    if (!rows.results?.length) {
      await ctx.tg.sendMessage(ctx.chatId, "No matching notes.");
      return;
    }
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Matches")}\n${rows.results.map((r) => `${code(String(r.id))} ${escapeHtml(r.body.length > 100 ? r.body.slice(0, 100) + "..." : r.body)}`).join("\n")}`);
    return;
  }
  if (op === "del") {
    const id = Number(parts[1]);
    if (!id) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/notes del <id>")}`);
      return;
    }
    await ctx.env.DB.prepare("DELETE FROM notes WHERE id = ?").bind(id).run();
    await ctx.tg.sendMessage(ctx.chatId, `Note ${id} deleted.`);
    return;
  }
  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/notes list|add|find|del")}.`);
}

/* ----------------------------- bookmarks ----------------------------- */

export async function cmdBookmarks(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    const rows = await ctx.env.DB.prepare("SELECT id, url, title, created_at FROM bookmarks ORDER BY id DESC LIMIT 15").all<{
      id: number;
      url: string;
      title: string | null;
    }>();
    if (!rows.results?.length) {
      await ctx.tg.sendMessage(ctx.chatId, `No bookmarks yet. Add one with ${code("/bookmarks add <url> [title]")}.`);
      return;
    }
    await ctx.tg.sendMessage(
      ctx.chatId,
      `${bold("Bookmarks")}\n${rows.results.map((r) => `${code(String(r.id))} ${escapeHtml(r.title ?? "")} ${r.url}`).join("\n")}\n\n${code("/bookmarks del <id>")} to delete.`
    );
    return;
  }
  if (op === "add") {
    const rest = ctx.args.trim().slice(op.length).trim();
    const url = rest.split(/\s+/)[0] ?? "";
    if (!url || !/^https?:\/\//i.test(url)) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/bookmarks add <url> [title]")}`);
      return;
    }
    const title = rest.slice(url.length).trim() || url;
    await ctx.env.DB.prepare("INSERT INTO bookmarks (url, title, created_at) VALUES (?, ?, ?)")
      .bind(url, title, new Date().toISOString())
      .run();
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Bookmark saved.")} ${escapeHtml(title)} — ${url}`);
    return;
  }
  if (op === "del") {
    const id = Number(parts[1]);
    if (!id) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/bookmarks del <id>")}`);
      return;
    }
    await ctx.env.DB.prepare("DELETE FROM bookmarks WHERE id = ?").bind(id).run();
    await ctx.tg.sendMessage(ctx.chatId, `Bookmark ${id} deleted.`);
    return;
  }
  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/bookmarks list|add|del")}.`);
}

/* ----------------------------- reminders ----------------------------- */

function parseWhen(env: Env, input: string): string | null {
  // "in 30m | in 2h | in 1d" or "at 2026-12-31 09:30" (Asia/Dhaka)
  const inMatch = input.match(/^in\s+(\d+)\s*(m|h|d)\s*$/i);
  if (inMatch) {
    const n = Number(inMatch[1]);
    const unit = inMatch[2].toLowerCase();
    const ms = unit === "m" ? 60000 : unit === "h" ? 3600000 : 86400000;
    return new Date(Date.now() + n * ms).toISOString();
  }
  const atMatch = input.match(/^at\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})$/i);
  if (atMatch) {
    const offset = Number(env.TZ_OFFSET_HOURS || 6);
    const iso = `${atMatch[1]}T${atMatch[2]}:00+0${Math.abs(offset)}:00`;
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

export async function cmdRemind(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    const rows = await ctx.env.DB.prepare("SELECT id, body, remind_at FROM reminders WHERE delivered = 0 ORDER BY remind_at LIMIT 15").all<{
      id: number;
      body: string;
      remind_at: string;
    }>();
    if (!rows.results?.length) {
      await ctx.tg.sendMessage(ctx.chatId, `No pending reminders. Set one: ${code("/remind in 30m <text>")} or ${code("/remind at 2026-12-31 09:00 <text>")} (Asia/Dhaka).`);
      return;
    }
    await ctx.tg.sendMessage(
      ctx.chatId,
      `${bold("Pending reminders")}\n${rows.results.map((r) => `${code(String(r.id))} ${r.remind_at.slice(0, 16).replace("T", " ")} UTC — ${escapeHtml(r.body)}`).join("\n")}\n\n${code("/remind del <id>")} to cancel.`
    );
    return;
  }
  if (op === "in" || op === "at") {
    const rest = ctx.args.trim().slice(op.length).trim();
    const when = parseWhen(ctx.env, `${op}${rest.startsWith(" ") ? rest : " " + rest}`);
    if (!when) {
      await ctx.tg.sendMessage(ctx.chatId, `Could not parse the time. Formats: ${code("/remind in 30m <text>")}, ${code("/remind in 2h <text>")}, ${code("/remind at 2026-12-31 09:00 <text>")} (Asia/Dhaka).`);
      return;
    }
    const body = rest.replace(/^(in\s+\d+\s*[mhd]|at\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})\s*/i, "");
    if (!body) {
      await ctx.tg.sendMessage(ctx.chatId, "Add the reminder text after the time.");
      return;
    }
    await ctx.env.DB.prepare("INSERT INTO reminders (chat_id, body, remind_at, delivered, created_at) VALUES (?, ?, ?, 0, ?)")
      .bind(ctx.chatId, body, when, new Date().toISOString())
      .run();
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Reminder set.")}\nAt ${when.slice(0, 16).replace("T", " ")} UTC — ${escapeHtml(body)}`);
    return;
  }
  if (op === "del") {
    const id = Number(parts[1]);
    if (!id) {
      await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/remind del <id>")}`);
      return;
    }
    await ctx.env.DB.prepare("DELETE FROM reminders WHERE id = ?").bind(id).run();
    await ctx.tg.sendMessage(ctx.chatId, `Reminder ${id} cancelled.`);
    return;
  }
  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/remind list|in|at|del")}.`);
}
