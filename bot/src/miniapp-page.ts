/* ==================================================================
   MINI APP PAGE — the Telegram Web App shell served at
   https://bot.mishu.dev/app (GET /app).

   Single-file, dependency-free UI. Telegram injects the signed
   initData into the webview; the page forwards it verbatim to
   /api/app/* which verifies the HMAC server-side. On top of the
   Telegram identity the app is PASSCODE-protected: the passcode is
   the same one as the full app, verified against the PBKDF2 hash in
   the app database; a short-lived unlock token (sessionStorage) is
   then sent with every request. English only, emoji-free by design.
   Tabs: Diary, Reminders, Money, Notes, Links, Status. Diary entries
   and expenses live in APP_DB (shared with the full app);
   reminders/notes/links in the bot database.
   ================================================================== */

import type { Env } from "./types";

function esc(s: string | number | null | undefined): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderMiniApp(env: Env): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Mishu Diary</title>
<script src="https://telegram.org/js/telegram-web-app.js"><\/script>
<style>
  :root {
    --bg: #0e1116; --card: #171b22; --fg: #e8eaed; --muted: #8b93a1;
    --line: rgba(255,255,255,0.10); --accent: #0f7a5c; --accent-ink: #ffffff;
    --danger: #b3261e; --ok: #2e7d32;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  html, body { height: 100%; }
  body {
    background: var(--bg); color: var(--fg);
    font-family: -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Noto Sans", sans-serif;
    font-size: 15px; line-height: 1.45; padding-bottom: 78px;
  }
  header {
    position: sticky; top: 0; z-index: 5; background: var(--bg);
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 16px 10px; border-bottom: 1px solid var(--line);
  }
  .brand { font-size: 13px; letter-spacing: 0.18em; font-weight: 700; text-transform: uppercase; }
  .brand span { color: var(--muted); font-weight: 500; }
  .who { font-size: 12px; color: var(--muted); text-align: right; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  main { padding: 14px 14px 20px; max-width: 640px; margin: 0 auto; }
  section.tab { display: none; }
  section.tab.active { display: block; }
  h2 { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); margin: 18px 2px 8px; }
  h2:first-child { margin-top: 2px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 14px; margin-bottom: 10px; }
  .row { display: flex; gap: 8px; }
  .row > * { flex: 1; min-width: 0; }
  input, textarea, select {
    width: 100%; font: inherit; color: var(--fg); background: var(--bg);
    border: 1px solid var(--line); border-radius: 9px; padding: 10px 11px; margin-bottom: 8px;
    outline: none; -webkit-appearance: none; appearance: none;
  }
  input:focus, textarea:focus, select:focus { border-color: var(--accent); }
  textarea { min-height: 84px; resize: vertical; }
  select { color-scheme: dark; }
  button { font: inherit; font-weight: 600; border: none; border-radius: 9px; padding: 11px 14px; cursor: pointer; background: var(--accent); color: var(--accent-ink); }
  button.ghost { background: transparent; color: var(--fg); border: 1px solid var(--line); }
  button.small { font-size: 12.5px; padding: 7px 11px; border-radius: 8px; }
  button.warn { background: transparent; color: var(--danger); border: 1px solid var(--line); }
  button:active { opacity: 0.8; }
  .item { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; margin-bottom: 9px; }
  .item .top { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
  .item .title { font-weight: 650; overflow-wrap: anywhere; }
  .item .meta { font-size: 12px; color: var(--muted); white-space: nowrap; }
  .item .body { margin-top: 6px; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--fg); font-size: 14px; }
  .item .tags { margin-top: 6px; font-size: 12px; color: var(--muted); overflow-wrap: anywhere; }
  .item .acts { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .amt { font-weight: 700; font-variant-numeric: tabular-nums; }
  .pill { display: inline-block; font-size: 11px; color: var(--muted); border: 1px solid var(--line); border-radius: 999px; padding: 2px 9px; margin-right: 6px; }
  .empty { color: var(--muted); font-size: 13.5px; text-align: center; padding: 22px 8px; }
  .hint { font-size: 12px; color: var(--muted); margin: 4px 2px 10px; }
  .toast {
    position: fixed; left: 50%; transform: translateX(-50%); bottom: 92px; z-index: 9;
    background: var(--card); border: 1px solid var(--line); color: var(--fg);
    padding: 9px 16px; border-radius: 999px; font-size: 13px; opacity: 0; pointer-events: none;
    transition: opacity 0.2s; max-width: 86%; text-align: center; overflow-wrap: anywhere;
  }
  .toast.show { opacity: 1; }
  .toast.err { color: #ff8a80; }
  nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 6;
    display: flex; justify-content: space-around; background: var(--card);
    border-top: 1px solid var(--line); padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
  }
  nav button { flex: 1; max-width: 110px; background: none; color: var(--muted); font-weight: 600; font-size: 11.5px; padding: 6px 0; border-radius: 9px; letter-spacing: 0.02em; }
  nav button.active { color: var(--accent-ink); background: var(--accent); }
  .lock { display: none; }
  .lock.show { display: block; text-align: center; padding-top: 90px; }
  .lock h1 { font-size: 18px; margin-bottom: 10px; }
  .lock p { color: var(--muted); font-size: 13.5px; max-width: 300px; margin: 0 auto 22px; }
  #app.hidden { display: none; }
  .kv { display: flex; justify-content: space-between; gap: 12px; padding: 7px 2px; border-bottom: 1px dashed var(--line); font-size: 13.5px; }
  .kv:last-child { border-bottom: 0; }
  .up { color: var(--ok); font-weight: 700; } .down { color: var(--danger); font-weight: 700; }
  .fileline { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 2px; border-bottom: 1px dashed var(--line); font-size: 12.5px; }
  .fileline:last-child { border-bottom: 0; }
  .fileline .k { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted); }
</style>
</head>
<body>

<div id="lock" class="lock">
  <h1>Restricted access</h1>
  <p>This space is bound to the owner account of the bot. Your Telegram identity could not be verified as the owner.</p>
  <button id="lock-close">Close</button>
</div>

<div id="pass" class="lock">
  <h1>Passcode required</h1>
  <p>Enter the same passcode you use in the full app. The diary stays locked until the passcode is verified.</p>
  <input id="pass-input" type="password" inputmode="numeric" autocomplete="off" placeholder="Passcode" maxlength="64" style="max-width:220px;margin:0 auto 10px;text-align:center;letter-spacing:0.25em">
  <div id="pass-err" class="hint" style="color:#ff8a80;min-height:16px"></div>
  <button id="pass-unlock">Unlock</button>
</div>

<div id="app" class="hidden">
  <header>
    <div class="brand">Mishu Diary <span>private</span></div>
    <div class="who" id="who"></div>
  </header>
  <main>
    <div class="toast" id="toast"></div>

    <section class="tab active" id="tab-diary">
      <h2>New entry</h2>
      <div class="card">
        <input id="diary-title" placeholder="Title (optional)">
        <textarea id="diary-body" placeholder="Write your diary entry..."></textarea>
        <div class="row">
          <select id="diary-mood">
            <option value="0">Mood: none</option>
            <option value="1">Mood: rough</option>
            <option value="2">Mood: low</option>
            <option value="3">Mood: okay</option>
            <option value="4">Mood: good</option>
            <option value="5">Mood: great</option>
          </select>
          <input id="diary-tags" placeholder="Tags, comma separated">
        </div>
        <button id="diary-save">Save entry</button>
      </div>
      <h2>Entries</h2>
      <input id="diary-search" placeholder="Search entries" style="margin-bottom:10px">
      <div id="diary-list"></div>
    </section>

    <section class="tab" id="tab-reminders">
      <h2>New reminder</h2>
      <div class="card">
        <textarea id="rem-text" placeholder="What should I remind you about?"></textarea>
        <div class="row">
          <input id="rem-date" type="date">
          <input id="rem-time" type="time">
        </div>
        <button id="rem-save">Set reminder</button>
      </div>
      <div class="hint">Reminders are delivered as Telegram messages by the bot.</div>
      <h2>Pending and recent</h2>
      <div id="rem-list"></div>
    </section>

    <section class="tab" id="tab-money">
      <h2>Add expense</h2>
      <div class="card">
        <input id="exp-title" placeholder="What did you spend on?">
        <div class="row">
          <input id="exp-amount" type="number" inputmode="decimal" placeholder="Amount">
          <input id="exp-cat" placeholder="Category">
        </div>
        <input id="exp-date" type="date">
        <button id="exp-save">Add expense</button>
      </div>
      <div class="hint" id="exp-summary"></div>
      <h2>Recent expenses</h2>
      <div id="exp-list"></div>
    </section>

    <section class="tab" id="tab-notes">
      <h2>Quick note</h2>
      <div class="card">
        <textarea id="note-body" placeholder="Note text..."></textarea>
        <button id="note-save">Save note</button>
      </div>
      <div class="hint">Notes are shared with the bot commands /notes add, /notes find.</div>
      <h2>Notes</h2>
      <div id="note-list"></div>
    </section>

    <section class="tab" id="tab-links">
      <h2>Save link</h2>
      <div class="card">
        <input id="bm-url" placeholder="https://...">
        <input id="bm-title" placeholder="Title (optional)">
        <button id="bm-save">Save link</button>
      </div>
      <h2>Bookmarks</h2>
      <div id="bm-list"></div>
    </section>

    <section class="tab" id="tab-status">
      <h2>Live status</h2>
      <div class="card" id="status-health"></div>
      <h2>Live content (mishu.dev)</h2>
      <div class="card" id="status-content"></div>
      <h2>Media archive</h2>
      <div class="card" id="status-files"></div>
      <h2>Shortcuts</h2>
      <div class="card">
        <button class="ghost" id="open-app" style="margin-bottom:8px">Open full personal app</button><br>
        <button class="ghost" id="open-site" style="margin-bottom:8px">Open portfolio site</button><br>
        <button class="ghost" id="do-refresh">Refresh data</button>
        <div class="hint" id="ver" style="margin-top:10px"></div>
      </div>
    </section>
  </main>

  <nav>
    <button data-tab="diary" class="active">Diary</button>
    <button data-tab="reminders">Reminders</button>
    <button data-tab="money">Money</button>
    <button data-tab="notes">Notes</button>
    <button data-tab="links">Links</button>
    <button data-tab="status">Status</button>
  </nav>
</div>

<script>
(function () {
  "use strict";
  var WA = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- theme ---------- */
  var tp = (WA && WA.themeParams) || {};
  function tint(k, fb) { return tp[k] || fb; }
  var root = document.documentElement.style;
  root.setProperty("--bg", tint("bg_color", "#0e1116"));
  root.setProperty("--card", tint("secondary_bg_color", "#171b22"));
  root.setProperty("--fg", tint("text_color", "#e8eaed"));
  root.setProperty("--muted", tint("hint_color", "#8b93a1"));
  root.setProperty("--accent", tint("button_color", "#0f7a5c"));
  root.setProperty("--accent-ink", tint("button_text_color", "#ffffff"));
  try { if (WA) { WA.ready(); WA.expand(); WA.setHeaderColor(tint("bg_color", "#0e1116")); WA.setBackgroundColor(tint("bg_color", "#0e1116")); } } catch (e) {}

  /* ---------- initData ---------- */
  var initData = "";
  try { initData = (WA && WA.initData) || ""; } catch (e) { initData = ""; }
  if (!initData) {
    var h = location.hash.replace(/^#/, "");
    var m = h.match(/tgWebAppData=([^&]+)/);
    if (m) initData = decodeURIComponent(m[1]);
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var toastTimer = null;
  function toast(msg, isErr) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast" + (isErr ? " err" : ""); }, 2600);
  }
  function api(path, opt) {
    opt = opt || {};
    return fetch(path, {
      method: opt.method || "GET",
      headers: { "Content-Type": "application/json", "X-Telegram-Init-Data": initData, "X-App-Unlock": unlockTok },
      body: opt.body ? JSON.stringify(opt.body) : undefined
    }).then(function (r) {
      return r.json().then(function (x) { return { status: r.status, data: x }; });
    }).then(function (res) {
      if (res.status === 401 && res.data && res.data.passcodeRequired) showPass();
      return res;
    }).catch(function () { return { status: 0, data: { ok: false, error: "network" } }; });
  }
  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function openLink(url) {
    try { if (WA && WA.openLink) { WA.openLink(url); return; } } catch (e) {}
    window.open(url, "_blank");
  }
  var APP_URL = "https://mishu.dev/app";
  var SITE_URL = "https://mishu.dev";
  var BOT_URL = location.origin;

  /* ---------- unlock token ---------- */
  var unlockTok = "";
  try { unlockTok = sessionStorage.getItem("md-unlock") || ""; } catch (e) { unlockTok = ""; }
  function storeUnlock(tok) {
    unlockTok = tok;
    try { sessionStorage.setItem("md-unlock", tok); } catch (e) {}
  }
  function showPass() {
    storeUnlock("");
    $("app").className = "hidden";
    $("lock").className = "lock";
    $("pass").className = "lock show";
    try { if (WA) WA.disableVerticalSwipes && WA.disableVerticalSwipes(); } catch (e) {}
    setTimeout(function () { var el = $("pass-input"); if (el && el.focus) el.focus(); }, 80);
  }
  function showIdentityLock() {
    $("app").className = "hidden";
    $("pass").className = "lock";
    $("lock").className = "lock show";
    try { if (WA) WA.disableVerticalSwipes && WA.disableVerticalSwipes(); } catch (e) {}
  }
  function unlockRequest() {
    var btn = $("pass-unlock");
    var pc = $("pass-input").value;
    if (!pc) { $("pass-err").textContent = "Enter the passcode."; return; }
    btn.disabled = true; btn.textContent = "Verifying...";
    fetch("/api/app/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Telegram-Init-Data": initData },
      body: JSON.stringify({ passcode: pc })
    }).then(function (r) {
      return r.json().then(function (x) { return { status: r.status, data: x }; });
    }).then(function (res) {
      btn.disabled = false; btn.textContent = "Unlock";
      if (res.status === 200 && res.data && res.data.ok && res.data.token) {
        storeUnlock(res.data.token);
        $("pass-err").textContent = "";
        $("pass").className = "lock";
        $("pass-input").value = "";
        try { if (WA && WA.HapticFeedback) WA.HapticFeedback.notificationOccurred("success"); } catch (e) {}
        bootApp();
      } else {
        $("pass-err").textContent = (res.data && res.data.error) || ("Unlock failed (" + res.status + ").");
        $("pass-input").value = "";
        try { var el = $("pass-input"); if (el && el.focus) el.focus(); } catch (e) {}
        try { if (WA && WA.HapticFeedback) WA.HapticFeedback.notificationOccurred("error"); } catch (e) {}
      }
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Unlock";
      $("pass-err").textContent = "Network error. Try again.";
    });
  }
  $("pass-unlock").addEventListener("click", unlockRequest);
  $("pass-input").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); unlockRequest(); } });

  /* ---------- bootstrap ---------- */
  var boot = null;
  function bootApp() {
    api("/api/app/bootstrap").then(function (res) {
      if (res.status === 200 && res.data && res.data.ok) {
        boot = res.data;
        $("app").className = "";
        $("lock").className = "lock";
        $("pass").className = "lock";
        $("who").textContent = boot.app.userName || boot.user.name || "owner";
        $("ver").textContent = "mishu-bot v" + boot.version + " - Telegram mini app";
        renderStatus();
        loadAll();
        return;
      }
      if (res.status === 401 && res.data && res.data.passcodeRequired) showPass();
      else showIdentityLock();
    });
  }
  bootApp();

  function loadAll() {
    loadDiary(); loadReminders(); loadExpenses(); loadNotes(); loadBookmarks();
  }

  /* ---------- tabs ---------- */
  var tabs = ["diary", "reminders", "money", "notes", "links", "status"];
  function showTab(name) {
    tabs.forEach(function (t) {
      var sec = $("tab-" + t);
      var btn = document.querySelector('nav button[data-tab="' + t + '"]');
      if (t === name) { sec.className = "tab active"; btn.className = "active"; }
      else { sec.className = "tab"; btn.className = ""; }
    });
    try { sessionStorage.setItem("md-tab", name); } catch (e) {}
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("nav button").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  try { var last = sessionStorage.getItem("md-tab"); if (last && tabs.indexOf(last) >= 0) showTab(last); } catch (e) {}

  /* ---------- diary ---------- */
  $("diary-save").addEventListener("click", function () {
    var title = $("diary-title").value.trim();
    var body = $("diary-body").value.trim();
    if (!title && !body) { toast("Nothing to save yet.", true); return; }
    var tags = $("diary-tags").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    api("/api/app/entries", { method: "POST", body: { title: title, body: body, mood: Number($("diary-mood").value), tags: tags, pinned: false } })
      .then(function (res) {
        if (res.status === 200 && res.data.ok) {
          toast("Entry saved.");
          $("diary-title").value = ""; $("diary-body").value = ""; $("diary-tags").value = "";
          loadDiary();
        } else toast("Save failed: " + (res.data.error || res.status), true);
      });
  });
  var searchTimer = null;
  $("diary-search").addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadDiary, 350);
  });
  function loadDiary() {
    var q = $("diary-search").value.trim();
    api("/api/app/entries" + (q ? "?q=" + encodeURIComponent(q) : "")).then(function (res) {
      if (res.status !== 200 || !res.data.ok) return;
      var list = res.data.entries || [];
      var el = $("diary-list");
      if (!list.length) { el.innerHTML = '<div class="empty">No entries yet. The first one starts the diary.</div>'; return; }
      el.innerHTML = list.map(function (e) {
        var tags = [];
        try { tags = JSON.parse(e.tags || "[]"); } catch (er) {}
        var moodWord = ["", "rough", "low", "okay", "good", "great"][Number(e.mood) || 0] || "";
        return '<div class="item">'
          + '<div class="top"><div class="title">' + (e.pinned ? "[pinned] " : "") + esc(e.title || "Untitled") + '</div><div class="meta">' + esc(fmtDate(e.createdAt)) + '</div></div>'
          + (e.body ? '<div class="body">' + esc(e.body) + '</div>' : "")
          + (moodWord || tags.length ? '<div class="tags">' + (moodWord ? '<span class="pill">mood: ' + moodWord + '</span>' : "") + tags.map(function (t) { return '<span class="pill">#' + esc(t) + '</span>'; }).join("") + '</div>' : "")
          + '<div class="acts">'
          + '<button class="small ghost" data-pin="' + esc(e.id) + '" data-pinnow="' + (e.pinned ? 1 : 0) + '">' + (e.pinned ? "Unpin" : "Pin") + '</button>'
          + '<button class="small warn" data-del-entry="' + esc(e.id) + '">Delete</button>'
          + '</div></div>';
      }).join("");
      el.querySelectorAll("[data-pin]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/entries/" + b.getAttribute("data-pin"), { method: "PUT", body: { pinned: b.getAttribute("data-pinnow") === "0" } })
            .then(function (r) { if (r.data.ok) { toast(b.getAttribute("data-pinnow") === "0" ? "Pinned." : "Unpinned."); loadDiary(); } });
        });
      });
      el.querySelectorAll("[data-del-entry]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!confirm("Delete this entry?")) return;
          api("/api/app/entries/" + b.getAttribute("data-del-entry"), { method: "DELETE" })
            .then(function (r) { if (r.data.ok) { toast("Entry deleted."); loadDiary(); } });
        });
      });
    });
  }

  /* ---------- reminders ---------- */
  $("rem-save").addEventListener("click", function () {
    var text = $("rem-text").value.trim();
    var d = $("rem-date").value, t = $("rem-time").value || "09:00";
    if (!text) { toast("Add the reminder text.", true); return; }
    if (!d) { toast("Pick a date.", true); return; }
    var when = new Date(d + "T" + t);
    if (isNaN(when.getTime())) { toast("Bad date or time.", true); return; }
    api("/api/app/reminders", { method: "POST", body: { text: text, when: when.toISOString() } })
      .then(function (res) {
        if (res.status === 200 && res.data.ok) {
          toast("Reminder set. The bot will message you.");
          $("rem-text").value = ""; $("rem-date").value = ""; $("rem-time").value = "";
          loadReminders();
        } else toast("Failed: " + (res.data.error || res.status), true);
      });
  });
  function loadReminders() {
    api("/api/app/reminders").then(function (res) {
      if (res.status !== 200 || !res.data.ok) return;
      var list = res.data.reminders || [];
      var el = $("rem-list");
      if (!list.length) { el.innerHTML = '<div class="empty">No reminders yet.</div>'; return; }
      el.innerHTML = list.map(function (r) {
        return '<div class="item">'
          + '<div class="top"><div class="title">' + esc(r.body) + '</div><div class="meta">' + esc(fmtDate(r.remind_at)) + (r.delivered ? " - sent" : "") + '</div></div>'
          + '<div class="acts">'
          + (r.delivered ? "" : '<button class="small ghost" data-done="' + r.id + '">Mark done</button>')
          + '<button class="small warn" data-del-rem="' + r.id + '">Delete</button>'
          + '</div></div>';
      }).join("");
      el.querySelectorAll("[data-done]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/reminders/" + b.getAttribute("data-done"), { method: "PUT", body: { delivered: true } })
            .then(function (r) { if (r.data.ok) { toast("Marked done."); loadReminders(); } });
        });
      });
      el.querySelectorAll("[data-del-rem]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/reminders/" + b.getAttribute("data-del-rem"), { method: "DELETE" })
            .then(function (r) { if (r.data.ok) { toast("Reminder deleted."); loadReminders(); } });
        });
      });
    });
  }

  /* ---------- expenses ---------- */
  var currency = "BDT";
  var symbol = "৳";
  $("exp-save").addEventListener("click", function () {
    var title = $("exp-title").value.trim();
    var amount = Number($("exp-amount").value);
    if (!title || !isFinite(amount) || amount <= 0) { toast("Title and a positive amount are required.", true); return; }
    api("/api/app/expenses", { method: "POST", body: { title: title, amount: amount, category: $("exp-cat").value.trim() || "Others", date: $("exp-date").value || undefined } })
      .then(function (res) {
        if (res.status === 200 && res.data.ok) {
          toast("Expense added.");
          $("exp-title").value = ""; $("exp-amount").value = ""; $("exp-cat").value = "";
          loadExpenses();
        } else toast("Failed: " + (res.data.error || res.status), true);
      });
  });
  function loadExpenses() {
    api("/api/app/expenses").then(function (res) {
      if (res.status !== 200 || !res.data.ok) return;
      var list = res.data.expenses || [];
      var el = $("exp-list");
      if (boot && boot.app.currency) currency = boot.app.currency;
      if (boot && boot.app.currencySymbol) symbol = boot.app.currencySymbol;
      if (boot) {
        $("exp-summary").textContent = "This month: " + symbol + " " + Number(boot.counts.expenseMonth).toLocaleString("en-US") + " (" + currency + ")";
      }
      if (!list.length) { el.innerHTML = '<div class="empty">No expenses tracked yet.</div>'; return; }
      el.innerHTML = list.map(function (x) {
        return '<div class="item">'
          + '<div class="top"><div class="title">' + esc(x.title) + '</div><div class="amt">' + esc(symbol) + " " + Number(x.amount).toLocaleString("en-US") + '</div></div>'
          + '<div class="tags"><span class="pill">' + esc(x.category) + '</span><span class="pill">' + esc(x.date || "") + '</span></div>'
          + '<div class="acts"><button class="small warn" data-del-exp="' + esc(x.id) + '">Delete</button></div>'
          + '</div>';
      }).join("");
      el.querySelectorAll("[data-del-exp]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/expenses/" + b.getAttribute("data-del-exp"), { method: "DELETE" })
            .then(function (r) { if (r.data.ok) { toast("Expense deleted."); loadExpenses(); } });
        });
      });
    });
  }

  /* ---------- notes ---------- */
  $("note-save").addEventListener("click", function () {
    var body = $("note-body").value.trim();
    if (!body) { toast("Note is empty.", true); return; }
    api("/api/app/notes", { method: "POST", body: { body: body } })
      .then(function (res) {
        if (res.status === 200 && res.data.ok) { toast("Note saved."); $("note-body").value = ""; loadNotes(); }
        else toast("Failed: " + (res.data.error || res.status), true);
      });
  });
  function loadNotes() {
    api("/api/app/notes").then(function (res) {
      if (res.status !== 200 || !res.data.ok) return;
      var list = res.data.notes || [];
      var el = $("note-list");
      if (!list.length) { el.innerHTML = '<div class="empty">No notes yet.</div>'; return; }
      el.innerHTML = list.map(function (n) {
        return '<div class="item">'
          + '<div class="top"><div class="title" style="font-weight:500">' + esc(n.body) + '</div></div>'
          + '<div class="meta" style="margin-top:6px;color:var(--muted);font-size:12px">' + esc(fmtDate(n.created_at)) + '</div>'
          + '<div class="acts"><button class="small warn" data-del-note="' + n.id + '">Delete</button></div>'
          + '</div>';
      }).join("");
      el.querySelectorAll("[data-del-note]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/notes/" + b.getAttribute("data-del-note"), { method: "DELETE" })
            .then(function (r) { if (r.data.ok) { toast("Note deleted."); loadNotes(); } });
        });
      });
    });
  }

  /* ---------- bookmarks ---------- */
  $("bm-save").addEventListener("click", function () {
    var url = $("bm-url").value.trim();
    if (!/^https?:\\/\\//i.test(url)) { toast("Enter a valid http(s) link.", true); return; }
    api("/api/app/bookmarks", { method: "POST", body: { url: url, title: $("bm-title").value.trim() } })
      .then(function (res) {
        if (res.status === 200 && res.data.ok) { toast("Link saved."); $("bm-url").value = ""; $("bm-title").value = ""; loadBookmarks(); }
        else toast("Failed: " + (res.data.error || res.status), true);
      });
  });
  function loadBookmarks() {
    api("/api/app/bookmarks").then(function (res) {
      if (res.status !== 200 || !res.data.ok) return;
      var list = res.data.bookmarks || [];
      var el = $("bm-list");
      if (!list.length) { el.innerHTML = '<div class="empty">No bookmarks yet.</div>'; return; }
      el.innerHTML = list.map(function (b) {
        return '<div class="item">'
          + '<div class="top"><div class="title">' + esc(b.title || b.url) + '</div></div>'
          + '<div class="meta" style="margin-top:4px;color:var(--muted);font-size:12px;overflow-wrap:anywhere">' + esc(b.url) + '</div>'
          + '<div class="acts">'
          + '<button class="small ghost" data-open="' + esc(b.url) + '">Open</button>'
          + '<button class="small warn" data-del-bm="' + b.id + '">Delete</button>'
          + '</div></div>';
      }).join("");
      el.querySelectorAll("[data-open]").forEach(function (b) {
        b.addEventListener("click", function () { openLink(b.getAttribute("data-open")); });
      });
      el.querySelectorAll("[data-del-bm]").forEach(function (b) {
        b.addEventListener("click", function () {
          api("/api/app/bookmarks/" + b.getAttribute("data-del-bm"), { method: "DELETE" })
            .then(function (r) { if (r.data.ok) { toast("Bookmark deleted."); loadBookmarks(); } });
        });
      });
    });
  }

  /* ---------- status ---------- */
  function renderStatus() {
    if (!boot) return;
    var h = boot.health || {};
    function line(label, up, detail) {
      return '<div class="kv"><span>' + label + '</span><b class="' + (up ? "up" : "down") + '">' + detail + '</b></div>';
    }
    $("status-health").innerHTML =
      line("Site (mishu.dev)", h.site && h.site.up, (h.site && h.site.up ? "UP" : "DOWN") + " - " + (h.site && h.site.status != null ? h.site.status : "no response") + " - " + (h.site ? h.site.ms : "-") + " ms")
      + line("Personal app", h.app && h.app.up, (h.app && h.app.up ? "UP" : "DOWN") + " - " + (h.app && h.app.status != null ? h.app.status : "no response") + " - " + (h.app ? h.app.ms : "-") + " ms")
      + '<div class="kv"><span>Entries</span><b>' + (boot.counts.entries || 0) + '</b></div>'
      + '<div class="kv"><span>Notes / Links</span><b>' + (boot.counts.notes || 0) + " / " + (boot.counts.bookmarks || 0) + '</b></div>'
      + '<div class="kv"><span>Pending reminders</span><b>' + (boot.counts.remindersPending || 0) + '</b></div>'
      + '<div class="kv"><span>Spent this month</span><b>' + esc(symbol) + " " + Number(boot.counts.expenseMonth || 0).toLocaleString("en-US") + '</b></div>';
    var c = boot.content || {};
    $("status-content").innerHTML =
      '<div class="kv"><span>Last live edit</span><b>' + (c.updatedAt ? esc(fmtDate(c.updatedAt)) + " UTC" : "none yet") + '</b></div>'
      + '<div class="kv"><span>GitHub sync</span><b class="' + (c.syncPending ? "down" : "up") + '">' + (c.syncPending ? "PENDING" : (c.syncedAt ? "OK" : "IDLE")) + '</b></div>'
      + '<div class="kv"><span>Last commit</span><b>' + (c.lastCommit ? esc(String(c.lastCommit).slice(0, 7)) : "-") + '</b></div>';
    api("/api/app/files").then(function (res) {
      var el = $("status-files");
      var files = (res.data && res.data.files) || [];
      if (!files.length) { el.innerHTML = '<div class="empty">Media archive is empty. Send any photo or document to the bot.</div>'; return; }
      el.innerHTML = files.map(function (f) {
        var name = String(f.key).replace("media/", "");
        return '<div class="fileline"><span class="k">' + esc(name) + '</span><button class="small ghost" data-copy="' + esc(f.url) + '">Copy URL</button></div>';
      }).join("");
      el.querySelectorAll("[data-copy]").forEach(function (b) {
        b.addEventListener("click", function () {
          var url = b.getAttribute("data-copy");
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { toast("URL copied."); }, function () { toast(url); });
          } else toast(url);
        });
      });
    });
    var c2 = boot.content || {};
    $("exp-summary").textContent = "This month: " + symbol + " " + Number(boot.counts.expenseMonth).toLocaleString("en-US") + " (" + currency + ")";
  }
  $("open-app").addEventListener("click", function () { openLink(APP_URL); });
  $("open-site").addEventListener("click", function () { openLink(SITE_URL); });
  $("do-refresh").addEventListener("click", function () {
    api("/api/app/bootstrap").then(function (res) {
      if (res.status === 200 && res.data.ok) {
        boot = res.data;
        if (boot.app.currencySymbol) symbol = boot.app.currencySymbol;
        if (boot.app.currency) currency = boot.app.currency;
        $("who").textContent = boot.app.userName || boot.user.name || "owner";
        renderStatus(); loadAll(); toast("Refreshed.");
      } else toast("Refresh failed.", true);
    });
  });
  $("lock-close").addEventListener("click", function () { try { WA && WA.close(); } catch (e) { window.close(); } });

  try { WA && WA.BackButton && WA.BackButton.onClick(function () { showTab("diary"); }); } catch (e) {}
})();
</script>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
