/* ==================================================================
   BACKUP — full snapshot of live content + personal data into R2.
   Snapshots are JSON objects under backups/<timestamp>.json and can
   be restored with a confirmation step.
   ================================================================== */

import { getPortfolio, getPosts, savePortfolio, savePosts } from "./content";
import type { Env } from "./types";
import { bold, code, escapeHtml, TelegramAPIAdapter } from "./types";

export type Snapshot = {
  createdAt: string;
  portfolio: Record<string, unknown>;
  posts: { posts: Record<string, unknown>[] };
  notes: unknown[];
  bookmarks: unknown[];
  reminders: unknown[];
};

export function backupKeyFor(d = new Date()): string {
  return `backups/${d.toISOString().replace(/[:.]/g, "-")}.json`;
}

export async function createSnapshot(env: Env): Promise<Snapshot> {
  const portfolio = await getPortfolio(env);
  const posts = await getPosts(env);
  const notes = await env.DB.prepare("SELECT * FROM notes ORDER BY id DESC LIMIT 1000").all();
  const bookmarks = await env.DB.prepare("SELECT * FROM bookmarks ORDER BY id DESC LIMIT 1000").all();
  const reminders = await env.DB.prepare("SELECT * FROM reminders ORDER BY id DESC LIMIT 1000").all();
  return {
    createdAt: new Date().toISOString(),
    portfolio: portfolio.data,
    posts: posts.data,
    notes: notes.results ?? [],
    bookmarks: bookmarks.results ?? [],
    reminders: reminders.results ?? [],
  };
}

export async function runBackup(env: Env, tg: TelegramAPIAdapter, chatId: number): Promise<void> {
  await tg.sendMessage(chatId, "Creating backup snapshot...");
  const snap = await createSnapshot(env);
  const json = JSON.stringify(snap, null, 2);
  const key = backupKeyFor();
  await env.MEDIA.put(key, json);
  const kb = Math.max(1, Math.round(json.length / 1024));
  await tg.sendMessage(chatId, `${bold("Backup complete")}\n${code(key)}\n${kb} KB stored in R2.`);
}

export async function listBackups(env: Env, limit = 8): Promise<string[]> {
  const res = await env.MEDIA.list({ prefix: "backups/", limit: 1000 });
  return res.objects.map((o) => o.key).slice(-limit).reverse();
}

export async function restoreBackup(
  env: Env,
  key: string,
  tg: TelegramAPIAdapter,
  chatId: number
): Promise<void> {
  const obj = await env.MEDIA.get(key);
  if (!obj) {
    await tg.sendMessage(chatId, "Backup not found.");
    return;
  }
  const snap = (await obj.json<Snapshot>()) as Snapshot;
  if (!snap?.portfolio) {
    await tg.sendMessage(chatId, "Backup file is not a valid snapshot.");
    return;
  }
  await savePortfolio(env, snap.portfolio, `restore from ${key}`);
  if (snap.posts?.posts) await savePosts(env, snap.posts.posts, `restore posts from ${key}`);
  await tg.sendMessage(
    chatId,
    `${bold("Restore complete")}\nLive content restored from ${code(key)}. The site is serving it now; the GitHub mirror commit is queued automatically.`
  );
}

export function backupsSummary(keys: string[]): string {
  if (!keys.length) return "No backups yet. Create one with /backup now.";
  const lines = keys.map((k) => `- ${code(k.replace("backups/", "").replace(".json", ""))}`);
  return `${bold("Backups (R2)")}\n${lines.join("\n")}\n\nRestore: ${code("/backup restore <timestamp>")}`;
}
