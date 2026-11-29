/* ==================================================================
   SESSION — per-chat conversation state for guided flows (content
   editing, post publishing, confirmations). Stored in KV.
   ================================================================== */

import type { Env, SessionState, SessionStore } from "./types";

const key = (chatId: number) => `sess:${chatId}`;

export function sessionFor(env: Env, chatId: number): SessionStore {
  return {
    async get(): Promise<SessionState> {
      return (await env.KV.get<SessionState>(key(chatId), "json")) ?? {};
    },
    async set(patch: Partial<SessionState>): Promise<void> {
      const cur = await this.get();
      const next: SessionState = { ...cur, ...patch, updatedAt: Date.now() };
      if (!next.flow && !next.step && !next.data) {
        await env.KV.delete(key(chatId));
        return;
      }
      await env.KV.put(key(chatId), JSON.stringify(next), { expirationTtl: 3600 });
    },
    async clear(): Promise<void> {
      await env.KV.delete(key(chatId));
    },
  };
}
