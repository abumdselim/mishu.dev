/* ==================================================================
   MINI APP API — the Telegram Web App (Mini App) backend.

   The mini app page is served at https://bot.mishu.dev/app and every
   API call under /api/app/* authenticates with the Telegram initData
   blob: HMAC-SHA256 verified against the bot token (official Telegram
   Web App spec), then gated to the single registered owner.

   Data planes:
   - Diary entries + expenses  -> APP_DB (mishu-app-db, shared with the
     full passcode-protected app at mishu.dev/app)
   - Telegram reminders + notes + bookmarks -> DB (mishu-bot-db, shared
     with the /remind /notes /bookmarks commands)
   - Media listing -> R2 (mishu-media)
   ================================================================== */

import { isOwner } from "./auth";
import { getPortfolio } from "./content";
import { checkTargetReliable as checkTarget } from "./monitor";
import { listMedia } from "./media";
import type { Env } from "./types";

/* --------------------------- initData auth --------------------------- */

export type MiniUser = { id: number; name: string; username?: string };

export async function verifyInitData(env: Env, raw: string): Promise<MiniUser | null> {
  if (!raw) return null;
  // Split on raw '&' first (encoded values cannot contain '&'), then
  // decode each value: the canonical data-check-string uses decoded
  // values (same as URLSearchParams / parse_qsl in Telegram's docs).
  const decodeValue = (s: string) => decodeURIComponent(s.replace(/\+/g, " "));
  const pairs: [string, string][] = raw.split("&").map((part) => {
    const i = part.indexOf("=");
    return i === -1 ? [part, ""] : [part.slice(0, i), decodeValue(part.slice(i + 1))];
  });
  const map = new Map(pairs);
  const hash = map.get("hash");
  if (!hash) return null;

  // data-check-string: every received field except hash, raw (still
  // url-encoded) values, sorted alphabetically, joined with newlines.
  const checkString = pairs
    .map(([k, v]) => `${k}=${v}`)
    .filter((line) => !line.startsWith("hash="))
    .sort()
    .join("\n");

  const enc = new TextEncoder();
  const encHmac = async (key: ArrayBuffer | Uint8Array, data: Uint8Array): Promise<ArrayBuffer> => {
    const material = key instanceof Uint8Array ? key : new Uint8Array(key);
    const cryptoKey = await crypto.subtle.importKey("raw", material, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return crypto.subtle.sign("HMAC", cryptoKey, data);
  };

  // secret_key = HMAC_SHA256("WebAppData", bot_token); hash = HMAC_SHA256(secret_key, data_check_string)
  const secret = await encHmac(enc.encode("WebAppData"), enc.encode(env.TELEGRAM_BOT_TOKEN));
  const sig = await encHmac(secret, enc.encode(checkString));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (hex.toLowerCase() !== hash.toLowerCase()) return null;

  // Freshness: Telegram re-issues initData on every app open.
  const authDate = Number(map.get("auth_date") ?? 0);
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;

  try {
    const user = JSON.parse(map.get("user") ?? "null") as {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    } | null;
    if (!user || typeof user.id !== "number") return null;
    const name =
      [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username || "owner";
    return { id: user.id, name, username: user.username };
  } catch {
    return null;
  }
}

async function appUser(request: Request, env: Env): Promise<MiniUser | null> {
  const raw = request.headers.get("X-Telegram-Init-Data") ?? "";
  const user = await verifyInitData(env, raw);
  if (!user) return null;
  if (!(await isOwner(env, user.id))) return null;
  return user;
}

/* ------------------------------ helpers ------------------------------ */

function j(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function newId(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${prefix}${Date.now().toString(36)}${rand}`;
}

async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

/* ------------------------------- router ------------------------------- */

export async function handleMiniAppApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // Every route requires verified initData + owner. The page shell
  // (HTML) is public but contains no data; data routes gate here.
  const user = await appUser(request, env);
  if (!user) return j({ ok: false, error: "owner only" }, 403);

  /* ------------------------------ bootstrap ------------------------------ */

  if (path === "/api/app/bootstrap" && method === "GET") {
    const [site, app] = [await checkTarget(env, env.SITE_URL), await checkTarget(env, env.APP_URL)];
    const settings = await env.APP_DB.prepare(
      "SELECT userName, userBio, theme, accentColor, currency, currencySymbol FROM AppSettings WHERE id = 'main'"
    ).first<{ userName: string; userBio: string; theme: string; accentColor: string; currency: string; currencySymbol: string }>();
    const month = new Date().toISOString().slice(0, 7);
    const [entries, notes, bookmarks, pending, expenseMonth, media] = await Promise.all([
      env.APP_DB.prepare("SELECT COUNT(*) AS c FROM Entry").first<{ c: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS c FROM notes").first<{ c: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS c FROM bookmarks").first<{ c: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS c FROM reminders WHERE delivered = 0").first<{ c: number }>(),
      env.APP_DB.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM Expense WHERE substr(date, 1, 7) = ?")
        .bind(month)
        .first<{ s: number }>(),
      listMedia(env, "media/", 10),
    ]);
    const { meta } = await getPortfolio(env);
    return j({
      ok: true,
      user,
      app: settings ?? { userName: "Mishu", userBio: "", theme: "dark", accentColor: "emerald", currency: "BDT", currencySymbol: "৳" },
      health: {
        site: { up: site.up, status: site.status, ms: site.ms },
        app: { up: app.up, status: app.status, ms: app.ms },
      },
      counts: {
        entries: entries?.c ?? 0,
        notes: notes?.c ?? 0,
        bookmarks: bookmarks?.c ?? 0,
        remindersPending: pending?.c ?? 0,
        expenseMonth: expenseMonth?.s ?? 0,
        media: media.length,
      },
      content: {
        updatedAt: meta.updatedAt ?? null,
        syncedAt: meta.syncedAt ?? null,
        syncPending: !!meta.syncPending,
        lastCommit: meta.lastCommit ?? null,
      },
      version: env.BOT_VERSION,
    });
  }

  /* -------------------------- diary entries (APP_DB) -------------------------- */

  if (path === "/api/app/entries" && method === "GET") {
    const q = url.searchParams.get("q")?.trim();
    const rows = q
      ? await env.APP_DB.prepare(
          "SELECT id, title, body, mood, tags, pinned, createdAt, updatedAt FROM Entry WHERE title LIKE ? OR body LIKE ? ORDER BY createdAt DESC LIMIT 100"
        )
          .bind(`%${q}%`, `%${q}%`)
          .all()
      : await env.APP_DB.prepare(
          "SELECT id, title, body, mood, tags, pinned, createdAt, updatedAt FROM Entry ORDER BY pinned DESC, createdAt DESC LIMIT 100"
        ).all();
    return j({ ok: true, entries: rows.results ?? [] });
  }

  if (path === "/api/app/entries" && method === "POST") {
    const body = await readJson<{ title?: string; body?: string; mood?: number; tags?: string[]; pinned?: boolean }>(request);
    if (!body || (!body.title?.trim() && !body.body?.trim())) return j({ ok: false, error: "title or body required" }, 400);
    const now = new Date().toISOString();
    const id = newId("e");
    await env.APP_DB.prepare(
      "INSERT INTO Entry (id, title, body, mood, tags, bgColor, pinned, level, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, 'default', ?, 'Medium', ?, ?)"
    )
      .bind(
        id,
        body.title?.trim() ?? "",
        body.body ?? "",
        Math.max(0, Math.min(5, Number(body.mood ?? 0))),
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean).slice(0, 10) : []),
        body.pinned ? 1 : 0,
        now,
        now
      )
      .run();
    return j({ ok: true, id });
  }

  const entryMatch = path.match(/^\/api\/app\/entries\/([^/]+)$/);
  if (entryMatch && method === "PUT") {
    const body = await readJson<{ title?: string; body?: string; mood?: number; pinned?: boolean }>(request);
    if (!body) return j({ ok: false, error: "body required" }, 400);
    const res = await env.APP_DB.prepare(
      "UPDATE Entry SET title = COALESCE(?, title), body = COALESCE(?, body), mood = COALESCE(?, mood), pinned = COALESCE(?, pinned), updatedAt = ? WHERE id = ?"
    )
      .bind(
        body.title?.trim() || null,
        body.body ?? null,
        body.mood === undefined ? null : Math.max(0, Math.min(5, Number(body.mood))),
        body.pinned === undefined ? null : body.pinned ? 1 : 0,
        new Date().toISOString(),
        entryMatch[1]
      )
      .run();
    return j({ ok: res.success });
  }

  if (entryMatch && method === "DELETE") {
    await env.APP_DB.prepare("DELETE FROM Entry WHERE id = ?").bind(entryMatch[1]).run();
    return j({ ok: true });
  }

  /* -------------------------- expenses (APP_DB) -------------------------- */

  if (path === "/api/app/expenses" && method === "GET") {
    const rows = await env.APP_DB.prepare(
      "SELECT id, title, amount, category, date, time, note, createdAt FROM Expense ORDER BY date DESC, createdAt DESC LIMIT 100"
    ).all();
    return j({ ok: true, expenses: rows.results ?? [] });
  }

  if (path === "/api/app/expenses" && method === "POST") {
    const body = await readJson<{ title?: string; amount?: number; category?: string; date?: string; note?: string }>(request);
    const amount = Number(body?.amount ?? NaN);
    if (!body || !body.title?.trim() || !Number.isFinite(amount) || amount <= 0)
      return j({ ok: false, error: "title and positive amount required" }, 400);
    const now = new Date();
    const id = newId("x");
    await env.APP_DB.prepare(
      "INSERT INTO Expense (id, title, amount, category, date, time, note, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
      .bind(
        id,
        body.title.trim(),
        amount,
        (body.category ?? "Others").trim() || "Others",
        (body.date ?? now.toISOString().slice(0, 10)).trim(),
        now.toISOString().slice(11, 16),
        body.note ?? "",
        now.toISOString(),
        now.toISOString()
      )
      .run();
    return j({ ok: true, id });
  }

  const expenseMatch = path.match(/^\/api\/app\/expenses\/([^/]+)$/);
  if (expenseMatch && method === "DELETE") {
    await env.APP_DB.prepare("DELETE FROM Expense WHERE id = ?").bind(expenseMatch[1]).run();
    return j({ ok: true });
  }

  /* --------------------- reminders (bot DB, Telegram-delivered) --------------------- */

  if (path === "/api/app/reminders" && method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT id, body, remind_at, delivered FROM reminders ORDER BY delivered ASC, remind_at ASC LIMIT 50"
    ).all<{ id: number; body: string; remind_at: string; delivered: number }>();
    return j({ ok: true, reminders: rows.results ?? [] });
  }

  if (path === "/api/app/reminders" && method === "POST") {
    const body = await readJson<{ text?: string; when?: string }>(request);
    const whenIso = body?.when ? new Date(body.when).toISOString() : new Date(Date.now() + 3600000).toISOString();
    if (!body?.text?.trim()) return j({ ok: false, error: "text required" }, 400);
    await env.DB.prepare("INSERT INTO reminders (chat_id, body, remind_at, delivered, created_at) VALUES (?, ?, ?, 0, ?)")
      .bind(user.id, body.text.trim(), whenIso, new Date().toISOString())
      .run();
    return j({ ok: true });
  }

  const reminderMatch = path.match(/^\/api\/app\/reminders\/([^/]+)$/);
  if (reminderMatch && (method === "PUT" || method === "DELETE")) {
    if (method === "PUT") {
      const body = await readJson<{ delivered?: boolean }>(request);
      if (!body) return j({ ok: false, error: "body required" }, 400);
      await env.DB.prepare("UPDATE reminders SET delivered = ? WHERE id = ?")
        .bind(body.delivered ? 1 : 0, Number(reminderMatch[1]))
        .run();
      return j({ ok: true });
    }
    await env.DB.prepare("DELETE FROM reminders WHERE id = ?").bind(Number(reminderMatch[1])).run();
    return j({ ok: true });
  }

  /* ------------------------------- notes ------------------------------- */

  if (path === "/api/app/notes" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id, body, created_at FROM notes ORDER BY id DESC LIMIT 50").all();
    return j({ ok: true, notes: rows.results ?? [] });
  }

  if (path === "/api/app/notes" && method === "POST") {
    const body = await readJson<{ body?: string }>(request);
    if (!body?.body?.trim()) return j({ ok: false, error: "body required" }, 400);
    await env.DB.prepare("INSERT INTO notes (body, created_at) VALUES (?, ?)")
      .bind(body.body.trim(), new Date().toISOString())
      .run();
    return j({ ok: true });
  }

  const noteMatch = path.match(/^\/api\/app\/notes\/([^/]+)$/);
  if (noteMatch && method === "DELETE") {
    await env.DB.prepare("DELETE FROM notes WHERE id = ?").bind(Number(noteMatch[1])).run();
    return j({ ok: true });
  }

  /* ----------------------------- bookmarks ----------------------------- */

  if (path === "/api/app/bookmarks" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id, url, title, created_at FROM bookmarks ORDER BY id DESC LIMIT 50").all();
    return j({ ok: true, bookmarks: rows.results ?? [] });
  }

  if (path === "/api/app/bookmarks" && method === "POST") {
    const body = await readJson<{ url?: string; title?: string }>(request);
    const urlStr = body?.url?.trim() ?? "";
    if (!/^https?:\/\//i.test(urlStr)) return j({ ok: false, error: "valid http(s) url required" }, 400);
    await env.DB.prepare("INSERT INTO bookmarks (url, title, created_at) VALUES (?, ?, ?)")
      .bind(urlStr, body?.title?.trim() || urlStr, new Date().toISOString())
      .run();
    return j({ ok: true });
  }

  const bookmarkMatch = path.match(/^\/api\/app\/bookmarks\/([^/]+)$/);
  if (bookmarkMatch && method === "DELETE") {
    await env.DB.prepare("DELETE FROM bookmarks WHERE id = ?").bind(Number(bookmarkMatch[1])).run();
    return j({ ok: true });
  }

  /* ------------------------------- media ------------------------------- */

  if (path === "/api/app/files" && method === "GET") {
    const keys = await listMedia(env, "media/", 24);
    return j({
      ok: true,
      files: keys.map((k) => ({ key: k, url: `${env.BOT_URL}/${k}` })),
    });
  }

  return j({ ok: false, error: "not found" }, 404);
}
