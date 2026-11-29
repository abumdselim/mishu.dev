/* ==================================================================
   MISHU-BOT v3 — personal control bot for mishu.dev.
   Entry point: fetch (webhook, dashboard, media, live-content) and
   scheduled (uptime checks, reminder delivery, daily digest).
   ================================================================== */

import type { Env, TgUpdate, TgMessage } from "./types";
import { TelegramAPIAdapter } from "./types";
import { sessionFor } from "./session";
import type { SessionStore } from "./types";
import { isOwner } from "./auth";
import { findCommand } from "./registry";
import { archiveIncomingFile, fileOf, contentTypeFor } from "./media";
import { handlePostNewFlow, finishPostNew, handlePostBlocksFlow, confirmDeletePost } from "./commands/posts";
import { applyContentEdit } from "./commands/content";
import { parseValue } from "./content";
import { confirmRestore } from "./commands/media";
import { runChecks, deliverReminders, dailyDigest } from "./monitor";
import { dashboardAuth, renderDashboard, handleDashboardAction, DashAuth } from "./dashboard";
import { renderMiniApp } from "./miniapp-page";
import { handleMiniAppApi } from "./miniapp";

/* --------------------------- update pipeline --------------------------- */

async function handleCommandMessage(env: Env, msg: TgMessage, tg: TelegramAPIAdapter): Promise<void> {
  const chatId = msg.chat.id;
  const session: SessionStore = sessionFor(env, chatId);
  const text = msg.text ?? "";
  const owner = await isOwner(env, msg.from?.id ?? 0);

  // Guided flows first.
  const sess = await session.get();
  if (sess.flow) {
    if (text.startsWith("/cancel")) {
      await session.clear();
      await tg.sendMessage(chatId, "Cancelled.");
      return;
    }
    switch (sess.flow) {
      case "post-new": {
        if (text.startsWith("/done")) {
          await finishPostNew(
            { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "posts", args: "", session },
            sess
          );
        } else {
          await handlePostNewFlow(
            { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "posts", args: "", session },
            sess
          );
        }
        return;
      }
      case "post-blocks": {
        await handlePostBlocksFlow(
          { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "posts", args: "", session },
          sess
        );
        return;
      }
      case "content-set": {
        const path = String((sess.data ?? {}).path ?? "");
        if (!text.startsWith("/")) {
          await applyContentEdit(
            { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "content", args: "", session },
            path,
            parseValue(text)
          );
          await session.clear();
        }
        return;
      }
      case "confirm-delete-post": {
        if (text.trim().toUpperCase() === "YES") {
          await confirmDeletePost(
            { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "posts", args: "", session }
          );
        } else {
          await session.clear();
          await tg.sendMessage(chatId, "Deletion cancelled.");
        }
        return;
      }
      case "confirm-restore": {
        if (text.trim().toUpperCase() === "YES") {
          await confirmRestore(
            { env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: "backup", args: "", session }
          );
        } else {
          await session.clear();
          await tg.sendMessage(chatId, "Restore cancelled.");
        }
        return;
      }
      case "note-add": {
        const body = text.trim();
        if (body && !body.startsWith("/")) {
          await env.DB.prepare("INSERT INTO notes (body, created_at) VALUES (?, ?)")
            .bind(body, new Date().toISOString())
            .run();
          await session.clear();
          await tg.sendMessage(chatId, "Note saved.");
        }
        return;
      }
    }
  }

  // File archival: anything visual or attached goes straight to R2.
  if (fileOf(msg)) {
    await archiveIncomingFile(env, tg, msg);
    return;
  }

  // Commands.
  if (text.startsWith("/")) {
    const body = text.slice(1); // strip the leading slash
    const firstSpace = body.search(/\s/);
    const cmdName = (firstSpace === -1 ? body : body.slice(0, firstSpace)).split("@")[0].toLowerCase();
    const cmd = findCommand(cmdName);
    if (!cmd) {
      if (owner) await tg.sendMessage(chatId, `Unknown command. Send /help for the command reference.`);
      return;
    }
    if (cmd.ownerOnly && !owner) return; // silent for non-owners
    const args = firstSpace === -1 ? "" : body.slice(firstSpace + 1).trim();
    await cmd.handler({ env, chatId, from: msg.from!, isOwner: owner, tg, msg, command: cmd.name, args, session });
    return;
  }

  if (owner) {
    await tg.sendMessage(
      chatId,
      "I did not recognise that input. Send /help for the command reference. Photos and documents are archived to R2 automatically."
    );
  }
}

async function handleUpdate(env: Env, update: TgUpdate, tg: TelegramAPIAdapter): Promise<void> {
  if (update.callback_query) {
    await tg.answerCallback(update.callback_query.id, "Use the command directly.");
    return;
  }
  const msg = update.message ?? update.edited_message;
  if (!msg) return;
  if (msg.chat.type !== "private") return; // private bot: private chats only
  await handleCommandMessage(env, msg, tg);
}

/* ------------------------------ fetch ------------------------------ */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const tg = new TelegramAPIAdapter(env.TELEGRAM_BOT_TOKEN);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    // Telegram webhook.
    if (path === "/webhook" && request.method === "POST") {
      const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (secret !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("forbidden", { status: 403 });
      }
      const update = (await request.json()) as TgUpdate;
      await handleUpdate(env, update, tg);
      return new Response("OK");
    }

    // Health probe.
    if (path === "/" && request.method === "GET") {
      return new Response(
        JSON.stringify({ ok: true, service: "mishu-bot", version: env.BOT_VERSION, time: new Date().toISOString() }),
        { headers: { "Content-Type": "application/json", ...CORS } }
      );
    }

    // Live content for the static site (same-origin via the site worker;
    // this endpoint is the CORS fallback for other consumers).
    if (path === "/api/live-content" && request.method === "GET") {
      const portfolio = await env.KV.get("live:portfolio", "json");
      const posts = await env.KV.get("live:posts", "json");
      const meta = (await env.KV.get("live:meta", "json")) ?? {};
      return new Response(JSON.stringify({ portfolio: portfolio ?? null, posts: posts ?? null, meta }), {
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS },
      });
    }

    // Public media serving (cacheable).
    if (path.startsWith("/media/")) {
      const key = decodeURIComponent(path.slice("/media/".length));
      const obj = await env.MEDIA.get(key);
      if (!obj) return new Response("not found", { status: 404 });
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("Content-Type", contentTypeFor(key));
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(obj.body, { headers });
    }

    // Telegram Mini App: diary / personal app opened inside Telegram.
    // The page shell is public (no data inside); every data route under
    // /api/app/* verifies signed Telegram initData + owner internally.
    if (path === "/app" && request.method === "GET") {
      return renderMiniApp(env);
    }
    if (path.startsWith("/api/app/")) {
      return handleMiniAppApi(request, env);
    }

    // Dashboard actions (auth enforced inside).
    if (path === "/api/dash/action" && request.method === "POST") {
      const auth = await dashboardAuth(request, env);
      return handleDashboardAction(request, env, auth);
    }

    // Dashboard.
    if (path === "/dashboard") {
      const auth = await dashboardAuth(request, env);
      if (auth === null) {
        return new Response(
          `<!doctype html><html lang="en"><body style="font-family:ui-monospace,monospace;background:#fcfcfc;color:#111;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h1 style="font-size:18px">Mishu Control Panel</h1><p style="font-size:13px;color:#666">Authorization required.<br>Open the Telegram bot and send <b>/dashboard</b> for a one-time link,<br>or sign in through Cloudflare Access.</p></div></body></html>`,
          { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
        );
      }
      if ("issueCookie" in auth) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: "/dashboard",
            "Set-Cookie": `${auth.issueCookie}; HttpOnly; Secure; SameSite=Lax; Max-Age=3600; Path=/`,
            "Cache-Control": "no-store",
          },
        });
      }
      // Cheap live probe line for the header card.
      let statusLine = "pending";
      try {
        const t0 = Date.now();
        const res = await fetch(env.SITE_URL, { method: "GET", redirect: "manual", signal: AbortSignal.timeout(5000) });
        statusLine = `${res.status} · ${Date.now() - t0} ms`;
      } catch {
        statusLine = "unreachable";
      }
      return renderDashboard(env, auth, statusLine);
    }

    return new Response("not found", { status: 404 });
  },

  /* ---------------------------- scheduled ---------------------------- */

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const tg = new TelegramAPIAdapter(env.TELEGRAM_BOT_TOKEN);
    if (controller.cron === "0 3 * * *") {
      // Daily digest at 09:00 Asia/Dhaka (03:00 UTC).
      ctx.waitUntil(runChecks(env, tg));
      ctx.waitUntil(deliverReminders(env, tg));
      ctx.waitUntil(dailyDigest(env, tg));
      return;
    }
    // Every 15 minutes: uptime checks + reminder delivery.
    ctx.waitUntil(runChecks(env, tg));
    ctx.waitUntil(deliverReminders(env, tg));
  },
};
