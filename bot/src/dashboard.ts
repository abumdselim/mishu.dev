/* ==================================================================
   DASHBOARD — the web control panel served at https://bot.mishu.dev/dashboard.

   Auth, in order of preference:
   1. Cloudflare Access — when the zone Access application is enabled,
      requests arrive with a Cf-Access-Jwt-Assertion header after the
      email OTP login. The worker trusts the edge: Access authenticated
      the request before it reached the origin.
   2. Telegram magic link — /dashboard in the bot issues a signed,
      single-use, 10-minute link. Exchanging the link sets an
      HttpOnly session cookie (1 hour) so page actions keep working.

   Actions (rebuild, backup, sync, quick edits) require the same auth.
   ================================================================== */

import { getPortfolio, savePortfolio, flushSyncQueue } from "./content";
import { ghRecentCommits, ghTriggerRebuild } from "./github";
import { createSnapshot, listBackups } from "./backup";
import { listMedia } from "./media";
import type { Env } from "./types";
import { escapeHtml } from "./types";

/* ------------------------------ crypto ------------------------------ */

async function hmacKey(env: Env): Promise<CryptoKey> {
  const material = `${env.TELEGRAM_WEBHOOK_SECRET}:${env.OWNER_CLAIM_CODE}:mishu-dash`;
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string): string {
  return atob(s.replace(/-/g, "+").replace(/_/g, "/"));
}

function randomId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return b64url(bytes);
}

async function sign(env: Env, body: string): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(env), new TextEncoder().encode(body));
  return b64url(new Uint8Array(sig));
}

/* ------------------------------ auth ------------------------------ */

export type DashAuth =
  | { mode: "access"; email: string }
  | { mode: "magic" }
  | { issueCookie: string } // token exchange: caller must Set-Cookie and redirect
  | null;

const MAGIC_JTI_TTL = 660; // 11 min
const SESSION_TTL = 3600; // 1 hour

export async function createMagicLink(env: Env, chatId: number): Promise<string> {
  const jti = randomId();
  const payload = { chat: chatId, exp: Math.floor(Date.now() / 1000) + 600, jti };
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await sign(env, body);
  await env.KV.put(`dash:magic:${jti}`, "1", { expirationTtl: MAGIC_JTI_TTL });
  return `${env.BOT_URL}/dashboard?token=${body}.${sig}`;
}

export async function dashboardAuth(request: Request, env: Env): Promise<DashAuth> {
  // 1. Cloudflare Access at the edge.
  const accessJwt = request.headers.get("Cf-Access-Jwt-Assertion");
  if (accessJwt) {
    let email = "unknown";
    try {
      const payload = JSON.parse(b64urlDecode(accessJwt.split(".")[1])) as { email?: string };
      if (payload.email) email = payload.email;
    } catch {
      /* display only */
    }
    return { mode: "access", email };
  }

  // 2. Session cookie (issued after a successful magic-link exchange).
  const cookie = request.headers.get("Cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)dash_sess=([^;]+)/);
  if (match) {
    const [body, sig] = match[1].split(".");
    if (body && sig) {
      const valid = await crypto.subtle.verify(
        "HMAC",
        await hmacKey(env),
        Uint8Array.from(b64urlDecode(sig), (c) => c.charCodeAt(0)),
        new TextEncoder().encode(body)
      );
      if (valid) {
        try {
          const payload = JSON.parse(b64urlDecode(body)) as { exp: number };
          if (payload.exp >= Math.floor(Date.now() / 1000)) return { mode: "magic" };
        } catch {
          /* fall through */
        }
      }
    }
  }

  // 3. Magic link exchange: consume the single-use token, grant cookie.
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (token) {
    const [body, sig] = token.split(".");
    if (body && sig) {
      const valid = await crypto.subtle.verify(
        "HMAC",
        await hmacKey(env),
        Uint8Array.from(b64urlDecode(sig), (c) => c.charCodeAt(0)),
        new TextEncoder().encode(body)
      );
      if (valid) {
        try {
          const payload = JSON.parse(b64urlDecode(body)) as { exp: number; jti: string };
          if (payload.exp >= Math.floor(Date.now() / 1000) && (await env.KV.get(`dash:magic:${payload.jti}`)) === "1") {
            await env.KV.delete(`dash:magic:${payload.jti}`); // single use
            const sess = { exp: Math.floor(Date.now() / 1000) + SESSION_TTL };
            const sessBody = b64url(new TextEncoder().encode(JSON.stringify(sess)));
            return { issueCookie: `dash_sess=${sessBody}.${await sign(env, sessBody)}` };
          }
        } catch {
          /* fall through */
        }
      }
    }
  }
  return null;
}

/* ----------------------------- actions ----------------------------- */

export async function handleDashboardAction(request: Request, env: Env, auth: DashAuth): Promise<Response> {
  if (!auth || "issueCookie" in auth) return json({ ok: false, error: "unauthorized" }, 401);
  const form = await request.formData();
  const action = String(form.get("action") ?? "");

  if (action === "rebuild") {
    const res = await ghTriggerRebuild(env);
    return json({ ok: res.ok, error: res.error });
  }
  if (action === "backup") {
    const snap = await createSnapshot(env);
    const key = `backups/${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    await env.MEDIA.put(key, JSON.stringify(snap, null, 2));
    return json({ ok: true, key });
  }
  if (action === "sync") {
    const res = await flushSyncQueue(env);
    return json({ ok: true, ...res });
  }
  if (action === "edit") {
    const path = String(form.get("path") ?? "");
    const value = String(form.get("value") ?? "");
    if (!path) return json({ ok: false, error: "missing path" });
    const { data } = await getPortfolio(env);
    const parts = path.split(".");
    let cur: unknown = data;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      cur = Array.isArray(cur) ? cur[Number(p)] : (cur as Record<string, unknown>)[p];
    }
    const last = parts[parts.length - 1];
    if (Array.isArray(cur)) cur[Number(last)] = value;
    else (cur as Record<string, unknown>)[last] = value;
    const res = await savePortfolio(env, data, `dashboard edit ${path}`);
    return json({ ok: true, synced: res.syncOk });
  }
  return json({ ok: false, error: "unknown action" });
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/* ----------------------------- rendering ----------------------------- */

export type DashSession = Exclude<NonNullable<DashAuth>, { issueCookie: string }>;

export async function renderDashboard(env: Env, auth: DashSession, statusLine: string): Promise<Response> {
  const { data, meta } = await getPortfolio(env);
  const profile = data["profile"] as Record<string, unknown> | undefined;
  const heroIntro = data["heroIntro"] as Record<string, unknown> | undefined;
  const cta = heroIntro?.["cta"] as Record<string, unknown> | undefined;

  const lastChecks = await env.DB.prepare(
    "SELECT target, up, status_code, response_ms, checked_at FROM uptime_checks ORDER BY id DESC LIMIT 6"
  ).all<{ target: string; up: number; status_code: number | null; response_ms: number; checked_at: string }>();

  const counts = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS c FROM notes").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS c FROM bookmarks").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS c FROM reminders WHERE delivered = 0").first<{ c: number }>(),
  ]);
  const commits = await ghRecentCommits(env, 4);
  const media = await listMedia(env, "media/", 8);
  const backups = await listBackups(env, 5);

  const authLabel =
    auth.mode === "access" ? `access (${auth.email})` : "magic link session";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Mishu Control Panel</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: #fcfcfc; color: #111; padding: 32px 20px 64px; }
  .wrap { max-width: 980px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #111; padding-bottom: 14px; margin-bottom: 22px; flex-wrap: wrap; gap: 8px; }
  h1 { font-size: 20px; letter-spacing: 0.02em; }
  .tag { font-size: 11px; color: #666; letter-spacing: 0.14em; text-transform: uppercase; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px; }
  section { border: 1px solid #ddd; background: #fff; padding: 16px 18px; }
  h2 { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #666; margin-bottom: 12px; }
  .kv { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-bottom: 1px dashed #eee; font-size: 13px; }
  .kv:last-child { border-bottom: 0; }
  .kv b { font-weight: 600; }
  .up { color: #0a7d33; font-weight: 700; } .down { color: #b3261e; font-weight: 700; }
  .list { font-size: 12.5px; color: #333; line-height: 1.7; word-break: break-all; }
  .btnrow { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
  button { font: inherit; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid #111; background: #111; color: #fff; padding: 9px 14px; cursor: pointer; }
  button.ghost { background: transparent; color: #111; }
  button:hover { opacity: 0.85; }
  form.inline { display: flex; gap: 8px; margin-top: 10px; }
  input[type=text] { flex: 1; min-width: 90px; font: inherit; font-size: 13px; border: 1px solid #bbb; padding: 8px 10px; background: #fff; color: #111; }
  .msg { margin-top: 10px; font-size: 12px; color: #0a7d33; min-height: 16px; }
  footer { margin-top: 26px; font-size: 11px; color: #888; display: flex; gap: 14px; flex-wrap: wrap; }
  a { color: #111; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>Mishu Control Panel</h1>
    <span class="tag">bot v${escapeHtml(env.BOT_VERSION)} — auth: ${escapeHtml(authLabel)}</span>
  </header>

  <div class="grid">
    <section>
      <h2>Live status</h2>
      <div class="kv"><span>Probe</span><b>${escapeHtml(statusLine)}</b></div>
      ${(lastChecks.results ?? [])
        .map(
          (c) =>
            `<div class="kv"><span>${escapeHtml(c.target)} ${escapeHtml(c.checked_at.slice(11, 16))} UTC</span><b class="${c.up ? "up" : "down"}">${c.status_code ?? "-"} · ${c.response_ms} ms</b></div>`
        )
        .join("")}
      <div class="kv"><span>Site</span><b><a href="${escapeHtml(env.SITE_URL)}">${escapeHtml(env.SITE_URL)}</a></b></div>
      <div class="kv"><span>App</span><b><a href="${escapeHtml(env.APP_URL)}">${escapeHtml(env.APP_URL)}</a></b></div>
    </section>

    <section>
      <h2>Live content</h2>
      <div class="kv"><span>Updated</span><b>${meta.updatedAt ? escapeHtml(meta.updatedAt.slice(0, 16).replace("T", " ")) + " UTC" : "none yet"}</b></div>
      <div class="kv"><span>GitHub sync</span><b class="${meta.syncPending ? "down" : "up"}">${meta.syncPending ? "PENDING" : meta.syncedAt ? "OK" : "IDLE"}</b></div>
      <div class="kv"><span>Last commit</span><b>${meta.lastCommit ? escapeHtml(meta.lastCommit.slice(0, 7)) : "-"}</b></div>
      <div class="kv"><span>Profile</span><b>${escapeHtml(String(profile?.name ?? "-"))}</b></div>
      <div class="kv"><span>CTA status</span><b>${escapeHtml(String(cta?.status ?? "-"))}</b></div>
      <form class="inline">
        <input type="text" name="path" placeholder="path e.g. heroIntro.cta.status">
        <input type="text" name="value" placeholder="new value">
        <button data-act="edit">Apply</button>
      </form>
      <div class="msg" data-msg="edit"></div>
    </section>

    <section>
      <h2>Builds</h2>
      ${commits
        .map((c) => `<div class="kv"><span>${escapeHtml(c.sha)}</span><b>${escapeHtml(c.message.slice(0, 42))}</b></div>`)
        .join("")}
      <div class="btnrow">
        <button data-act="rebuild" class="ghost">Trigger rebuild</button>
        <button data-act="sync" class="ghost">Flush GitHub sync</button>
      </div>
      <div class="msg" data-msg="rebuild"></div>
    </section>

    <section>
      <h2>Personal data</h2>
      <div class="kv"><span>Notes</span><b>${counts[0]?.c ?? 0}</b></div>
      <div class="kv"><span>Bookmarks</span><b>${counts[1]?.c ?? 0}</b></div>
      <div class="kv"><span>Pending reminders</span><b>${counts[2]?.c ?? 0}</b></div>
      <div class="kv"><span>Media (recent)</span><b>${media.length}</b></div>
      <div class="list">${media.map((k) => escapeHtml(k.replace("media/", ""))).join("<br>") || "-"}</div>
    </section>

    <section>
      <h2>Backups</h2>
      <div class="list">${backups.map((k) => escapeHtml(k.replace("backups/", "").replace(".json", ""))).join("<br>") || "none yet"}</div>
      <div class="btnrow">
        <button data-act="backup" class="ghost">Create backup now</button>
      </div>
      <div class="msg" data-msg="backup"></div>
    </section>
  </div>

  <footer>
    <span>${escapeHtml(env.BOT_URL)}</span>
    <a href="${escapeHtml(env.SITE_URL)}">mishu.dev</a>
    <a href="${escapeHtml(env.APP_URL)}">/app</a>
    <span>Reload for the latest state</span>
  </footer>
</div>
<script>
  document.querySelectorAll("[data-act]").forEach((btn) => {
    btn.addEventListener("click", async (ev) => {
      const el = ev.currentTarget;
      const act = el.getAttribute("data-act");
      const msg = document.querySelector('[data-msg="' + act + '"]');
      const fd = new FormData();
      fd.append("action", act);
      if (act === "edit") {
        const form = el.closest("section").querySelector("form.inline");
        fd.append("path", form.querySelector('[name=path]').value.trim());
        fd.append("value", form.querySelector('[name=value]').value);
      }
      el.disabled = true;
      try {
        const res = await fetch("/api/dash/action", { method: "POST", body: fd });
        const out = await res.json();
        if (msg) msg.textContent = out.ok ? "Done." : "Error: " + (out.error || "unknown");
        if (out.ok && act !== "edit") setTimeout(() => location.reload(), 800);
      } catch (e) {
        if (msg) msg.textContent = "Request failed.";
      }
      el.disabled = false;
    });
  });
</script>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
