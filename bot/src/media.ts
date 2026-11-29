/* ==================================================================
   MEDIA — R2 media archive. Anything sent to the bot (photo, video,
   audio, document) is archived to R2 under media/YYYY/MM/ and served
   publicly (cacheable) at https://bot.mishu.dev/media/<key>, so the
   portfolio content can reference fresh media instantly.
   ================================================================== */

import type { Env, TgMessage } from "./types";
import { bold, code, escapeHtml, TelegramAPIAdapter } from "./types";

export function mediaKeyFor(timestamp: Date, name: string): string {
  const safe = name.replace(/[^\w.\-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
  const y = timestamp.getUTCFullYear();
  const m = String(timestamp.getUTCMonth() + 1).padStart(2, "0");
  const stamp = timestamp.toISOString().replace(/\D/g, "").slice(0, 14);
  return `media/${y}/${m}/${stamp}-${safe}`;
}

export function fileOf(msg: TgMessage): { fileId: string; name: string } | null {
  if (msg.photo?.length) {
    const best = msg.photo[msg.photo.length - 1];
    return { fileId: best.file_id, name: `photo-${best.width}x${best.height}.jpg` };
  }
  if (msg.document) return { fileId: msg.document.file_id, name: msg.document.file_name ?? "document" };
  if (msg.video) return { fileId: msg.video.file_id, name: "video.mp4" };
  if (msg.audio) return { fileId: msg.audio.file_id, name: "audio.mp3" };
  if (msg.voice) return { fileId: msg.voice.file_id, name: "voice.ogg" };
  return null;
}

export async function archiveIncomingFile(env: Env, tg: TelegramAPIAdapter, msg: TgMessage): Promise<void> {
  const file = fileOf(msg);
  if (!file) return;
  const meta = await tg.getFile(file.fileId);
  if (!meta?.file_path) {
    await tg.sendMessage(msg.chat.id, "Archive failed: could not resolve the file from Telegram.");
    return;
  }
  const buf = await tg.downloadFile(meta.file_path);
  if (!buf) {
    await tg.sendMessage(msg.chat.id, "Archive failed: download error. Note: Telegram caps bot downloads at 20 MB.");
    return;
  }
  const key = mediaKeyFor(new Date(), file.name);
  await env.MEDIA.put(key, buf);
  const sizeKb = Math.max(1, Math.round(buf.byteLength / 1024));
  await tg.sendMessage(
    msg.chat.id,
    `${bold("Archived to R2")}\n${code(key)}\n${sizeKb} KB\n\nPublic URL:\n${env.BOT_URL}/media/${key}`
  );
}

export async function listMedia(env: Env, prefix: string, limit = 12): Promise<string[]> {
  const res = await env.MEDIA.list({ prefix, limit: 1000 });
  const keys = res.objects.map((o) => o.key).filter((k) => !k.startsWith("backups/"));
  return keys.slice(0, limit);
}

export function contentTypeFor(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    mp4: "video/mp4",
    webm: "video/webm",
    mp3: "audio/mpeg",
    ogg: "audio/ogg",
    pdf: "application/pdf",
    txt: "text/plain; charset=utf-8",
    md: "text/markdown; charset=utf-8",
    json: "application/json",
    zip: "application/zip",
  };
  return map[ext] ?? "application/octet-stream";
}

export function mediaSummary(keys: string[]): string {
  if (!keys.length) return "No media stored yet. Send any photo or document to archive it.";
  const lines = keys.map((k) => `- ${code(k)}`);
  return `${bold("Media (R2 mishu-media)")}\n${lines.join("\n")}\n\nServe: ${code("/files url <key>")}`;
}
