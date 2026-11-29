/* ==================================================================
   MINI APP API — the Telegram Web App (Mini App) backend.

   The mini app page is served at https://bot.mishu.dev/app and every
   API call under /api/app/* authenticates with the Telegram initData
   blob: HMAC-SHA256 verified against the bot token (official Telegram
   Web App spec), then gated to the single registered owner. On top of
   the Telegram identity every data route requires the PASSCODE — the
   same passcode the full app (mishu.dev/app) uses, verified against
   the PBKDF2 hash in AppSettings.pinHash. A successful unlock issues
   a short-lived HMAC token (X-App-Unlock) bound to the owner id and
   to the current pinHash, so changing the passcode revokes sessions.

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

/* --------------------------- passcode gate --------------------------- */

// The full personal app stores its passcode as a PBKDF2 verification
// hash in APP_DB.AppSettings.pinHash with the format
//   pbkdf2$<iterations>$<base64 salt>$<base64 hash>
// (salt 16 bytes, hash 32 bytes, standard or URL-safe base64, no
// padding). Verifying against it means the mini app unlocks with the
// SAME passcode as mishu.dev/app while never learning the passcode.
// Because implementations vary in details that cannot be inferred
// from the hash alone (PRF used with a 32-byte output, salt passed
// as decoded bytes vs as the literal string), a small compatibility
// matrix is tried on failure. Unlock attempts are rate limited in KV.

const UNLOCK_TTL_S = 8 * 3600; // unlock token lifetime
const UNLOCK_MAX_ATTEMPTS = 5; // per window
const UNLOCK_WINDOW_S = 15 * 60; // attempt window
const ATTEMPTS_KEY = (userId: number) => `miniapp:unlockattempts:${userId}`;

function bytesToB64(b: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
  return btoa(bin).replace(/=+$/, "");
}

function b64ToBytes(s: string): Uint8Array | null {
  const norm = s.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const bin = atob(norm + "=".repeat((4 - (norm.length % 4)) % 4));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

function hexOf(b: Uint8Array): string {
  return Array.from(b)
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  const ab = new TextEncoder().encode(a);
  const bb = new TextEncoder().encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return hexOf(new Uint8Array(d));
}

async function pbkdf2Bits(
  passcode: string,
  salt: BufferSource,
  iterations: number,
  bits: number,
  algo: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(passcode), "PBKDF2", false, ["deriveBits"]);
  const out = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: algo, salt, iterations }, key, bits);
  return new Uint8Array(out);
}

async function verifyPinHash(pinHash: string, passcode: string): Promise<boolean> {
  const parts = pinHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  const saltB64 = parts[2];
  const want = b64ToBytes(parts[3]);
  if (!Number.isFinite(iterations) || iterations < 1 || iterations > 5_000_000 || !saltB64 || !want || !want.length)
    return false;

  // PRF implied by the derived length (32 bytes = SHA-256, 48 = SHA-384,
  // 64 = SHA-512); a 32-byte output with SHA-1 is also covered.
  const bits = want.length * 8;
  const algos: ("SHA-256" | "SHA-384" | "SHA-512" | "SHA-1")[] =
    bits === 256 ? ["SHA-256", "SHA-1"] : bits === 384 ? ["SHA-384"] : bits === 512 ? ["SHA-512"] : ["SHA-256"];
  const saltBytes = b64ToBytes(saltB64);
  const saltVariants: (BufferSource | null)[] = [saltBytes, new TextEncoder().encode(saltB64)];

  const gotB64 = bytesToB64(want);
  for (const algo of algos) {
    for (const salt of saltVariants) {
      if (!salt) continue;
      try {
        const got = await pbkdf2Bits(passcode, salt, iterations, bits, algo);
        if (timingSafeEqual(bytesToB64(got), gotB64)) return true;
      } catch {
        // try the next variant
      }
    }
  }
  return false;
}

// pinHash the tokens are bound to: the app pin, falling back to the
// optional APP_PASSCODE secret when the app has no pin configured.
async function gatePinHash(env: Env): Promise<string | null> {
  const row = await env.APP_DB.prepare("SELECT pinHash FROM AppSettings WHERE id = 'main'")
    .first<{ pinHash: string | null }>();
  if (row?.pinHash) return row.pinHash;
  return env.APP_PASSCODE ? `secret$1$${await sha256Hex(env.APP_PASSCODE)}` : null;
}

async function unlockTokenFor(pinHash: string, userId: number): Promise<{ token: string; expiresAt: number }> {
  const exp = Math.floor(Date.now() / 1000) + UNLOCK_TTL_S;
  const key = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mishu-miniapp-unlock|" + pinHash));
  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(`${userId}|${exp}`));
  return { token: `${exp}.${hexOf(new Uint8Array(sig))}`, expiresAt: exp };
}

async function verifyUnlockToken(token: string, pinHash: string, userId: number): Promise<boolean> {
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const key = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mishu-miniapp-unlock|" + pinHash));
  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(`${userId}|${exp}`));
  return timingSafeEqual(token.slice(dot + 1), hexOf(new Uint8Array(sig)));
}

type AttemptState = { count: number; resetAt: number };

async function registerFailedAttempt(env: Env, userId: number): Promise<number> {
  const st = (await env.KV.get<AttemptState>(ATTEMPTS_KEY(userId), "json")) ?? null;
  const now = Date.now();
  const state: AttemptState =
    st && st.resetAt > now ? { count: st.count + 1, resetAt: st.resetAt } : { count: 1, resetAt: now + UNLOCK_WINDOW_S * 1000 };
  const ttl = Math.max(60, Math.ceil((state.resetAt - now) / 1000));
  await env.KV.put(ATTEMPTS_KEY(userId), JSON.stringify(state), { expirationTtl: ttl });
  return Math.max(0, UNLOCK_MAX_ATTEMPTS - state.count);
}

async function clearAttempts(env: Env, userId: number): Promise<void> {
  await env.KV.delete(ATTEMPTS_KEY(userId));
}

async function handleUnlock(request: Request, env: Env, user: MiniUser): Promise<Response> {
  const body = await readJson<{ passcode?: string }>(request);
  const passcode = (body?.passcode ?? "").trim();
  if (!passcode) return j({ ok: false, error: "passcode required" }, 400);

  const pinHash = await gatePinHash(env);
  if (!pinHash)
    return j({ ok: false, error: "No passcode is configured yet. Set one in the full app settings first." }, 500);

  const st = (await env.KV.get<AttemptState>(ATTEMPTS_KEY(user.id), "json")) ?? null;
  const now = Date.now();
  if (st && st.resetAt > now && st.count >= UNLOCK_MAX_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((st.resetAt - now) / 60000));
    return j({ ok: false, error: `Too many wrong attempts. Try again in ${mins} min.`, locked: true }, 429);
  }

  let ok = false;
  if (pinHash.startsWith("secret$")) {
    // Fallback gate (APP_PASSCODE secret): compare SHA-256 digests.
    ok = timingSafeEqual(await sha256Hex(passcode), pinHash.split("$")[2] ?? "");
  } else {
    ok = await verifyPinHash(pinHash, passcode);
  }

  if (!ok) {
    const left = await registerFailedAttempt(env, user.id);
    return j(
      {
        ok: false,
        error: left > 0 ? `Wrong passcode. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many wrong attempts. Locked for 15 minutes.",
        attemptsLeft: left,
      },
      401
    );
  }

  await clearAttempts(env, user.id);
  const { token, expiresAt } = await unlockTokenFor(pinHash, user.id);
  return j({ ok: true, token, expiresAt, ttlSeconds: UNLOCK_TTL_S });
}

/* ------------------------------- router ------------------------------- */

export async function handleMiniAppApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // Layer 1: verified Telegram identity, owner only. The page shell
  // (HTML) is public but contains no data; data routes gate here.
  const user = await appUser(request, env);
  if (!user) return j({ ok: false, error: "owner only" }, 403);

  // Layer 2: the passcode. /api/app/unlock verifies the passcode (the
  // same one as the full app) and issues a short-lived token; every
  // other route requires that token on top of the signed identity.
  if (path === "/api/app/unlock" && method === "POST") {
    return handleUnlock(request, env, user);
  }
  const pinHash = await gatePinHash(env);
  const unlock = request.headers.get("X-App-Unlock") ?? "";
  if (!pinHash || !unlock || !(await verifyUnlockToken(unlock, pinHash, user.id))) {
    return j({ ok: false, error: "passcode required", passcodeRequired: true }, 401);
  }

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
