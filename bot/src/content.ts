/* ==================================================================
   LIVE CONTENT — the heart of "Telegram control goes live directly".
   Source of truth for the LIVE site is KV (the static site reads it
   through the site worker's /api/live-content endpoint within seconds
   of an edit). The GitHub copy of content/*.json is the version
   history: every live write is mirrored there as a commit, and if
   that mirror fails it is queued and retried — the live site never
   depends on GitHub.
   ================================================================== */

import { ghGetFile, ghPutFile } from "./github";
import type { Env } from "./types";

export type LiveMeta = {
  updatedAt: string | null;
  syncedAt: string | null;
  syncPending: boolean;
  lastCommit: string | null;
};

export type LiveContent<T> = { data: T; meta: LiveMeta };

const PORTFOLIO_KEY = "live:portfolio";
const POSTS_KEY = "live:posts";
const META_KEY = "live:meta";
const SYNC_QUEUE_KEY = "sync:pending";

type SyncTask = { path: string; text: string; message: string; at: string };

const EMPTY_META: LiveMeta = {
  updatedAt: null,
  syncedAt: null,
  syncPending: false,
  lastCommit: null,
};

export async function readMeta(env: Env): Promise<LiveMeta> {
  return (await env.KV.get<LiveMeta>(META_KEY, "json")) ?? EMPTY_META;
}

async function writeMeta(env: Env, patch: Partial<LiveMeta>): Promise<LiveMeta> {
  const meta = { ...(await readMeta(env)), ...patch };
  await env.KV.put(META_KEY, JSON.stringify(meta));
  return meta;
}

/* --------------------------- base loading --------------------------- */

async function basePortfolio(env: Env): Promise<Record<string, unknown>> {
  const kv = await env.KV.get<Record<string, unknown>>(PORTFOLIO_KEY, "json");
  if (kv) return kv;
  const gh = await ghGetFile(env, "content/portfolio.json");
  if (gh?.text) {
    try {
      return JSON.parse(gh.text) as Record<string, unknown>;
    } catch {
      /* fall through */
    }
  }
  throw new Error("No portfolio content found in KV or GitHub.");
}

async function basePosts(env: Env): Promise<{ posts: Record<string, unknown>[] }> {
  const kv = await env.KV.get<{ posts: Record<string, unknown>[] }>(POSTS_KEY, "json");
  if (kv) return kv;
  const gh = await ghGetFile(env, "content/blog-posts.json");
  if (gh?.text) {
    try {
      return JSON.parse(gh.text) as { posts: Record<string, unknown>[] };
    } catch {
      /* fall through */
    }
  }
  return { posts: [] };
}

/* ------------------------------ writes ------------------------------ */

async function syncToGitHub(env: Env, path: string, text: string, message: string): Promise<boolean> {
  const res = await ghPutFile(env, path, text, message);
  if (res.ok) {
    await writeMeta(env, { syncedAt: new Date().toISOString(), syncPending: false, lastCommit: res.sha ?? null });
    return true;
  }
  // Queue for retry — live content stays unaffected.
  const queue = (await env.KV.get<SyncTask[]>(SYNC_QUEUE_KEY, "json")) ?? [];
  queue.push({ path, text, message, at: new Date().toISOString() });
  await env.KV.put(SYNC_QUEUE_KEY, JSON.stringify(queue.slice(-20)));
  await writeMeta(env, { syncPending: true });
  return false;
}

export async function flushSyncQueue(env: Env): Promise<{ flushed: number; remaining: number }> {
  const queue = (await env.KV.get<SyncTask[]>(SYNC_QUEUE_KEY, "json")) ?? [];
  if (!queue.length) return { flushed: 0, remaining: 0 };
  let flushed = 0;
  for (const task of queue) {
    const ok = await syncToGitHub(env, task.path, task.text, task.message);
    if (!ok) break;
    flushed++;
  }
  const remaining = queue.length - flushed;
  await env.KV.put(SYNC_QUEUE_KEY, JSON.stringify(remaining > 0 ? queue.slice(flushed) : []));
  if (remaining === 0) await writeMeta(env, { syncPending: false });
  return { flushed, remaining };
}

export async function savePortfolio(
  env: Env,
  data: Record<string, unknown>,
  label: string
): Promise<{ syncOk: boolean; meta: LiveMeta }> {
  const json = JSON.stringify(data, null, 2) + "\n";
  await env.KV.put(PORTFOLIO_KEY, json);
  await writeMeta(env, { updatedAt: new Date().toISOString() });
  const syncOk = await syncToGitHub(env, "content/portfolio.json", json, `bot: ${label}`);
  const meta = await readMeta(env);
  return { syncOk, meta };
}

export async function savePosts(
  env: Env,
  posts: Record<string, unknown>[],
  label: string
): Promise<{ syncOk: boolean; meta: LiveMeta }> {
  const json = JSON.stringify({ posts }, null, 2) + "\n";
  await env.KV.put(POSTS_KEY, json);
  await writeMeta(env, { updatedAt: new Date().toISOString() });
  const syncOk = await syncToGitHub(env, "content/blog-posts.json", json, `bot: ${label}`);
  const meta = await readMeta(env);
  return { syncOk, meta };
}

export async function getPortfolio(env: Env): Promise<LiveContent<Record<string, unknown>>> {
  return { data: await basePortfolio(env), meta: await readMeta(env) };
}

export async function getPosts(env: Env): Promise<LiveContent<{ posts: Record<string, unknown>[] }>> {
  return { data: await basePosts(env), meta: await readMeta(env) };
}

/* --------------------------- dot-path edits --------------------------- */

export function getByPath(obj: unknown, path: string): unknown {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    if (Array.isArray(cur)) cur = cur[Number(p)];
    else if (typeof cur === "object") cur = (cur as Record<string, unknown>)[p];
    else return undefined;
  }
  return cur;
}

export function setByPath(obj: unknown, path: string, value: unknown): boolean {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (Array.isArray(cur)) cur = cur[Number(p)];
    else if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[p];
    else return false;
    if (cur == null) return false;
  }
  const last = parts[parts.length - 1];
  if (Array.isArray(cur)) {
    const idx = Number(last);
    if (Number.isNaN(idx)) return false;
    cur[idx] = value;
    return true;
  }
  if (cur && typeof cur === "object") {
    (cur as Record<string, unknown>)[last] = value;
    return true;
  }
  return false;
}

/** Parse a raw value: JSON first (objects, arrays, numbers, booleans),
    otherwise the raw string (single-line). Multi-line text uses \n escapes. */
export function parseValue(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* plain text */
  }
  return trimmed.replace(/\\n/g, "\n");
}
