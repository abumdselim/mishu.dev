/* ==================================================================
   AUTH — private bot gate. Exactly one owner (the user), identified
   by Telegram user id and stored in KV. First-run provisioning sets
   the owner id directly; the /claim flow with OWNER_CLAIM_CODE is the
   recovery path if ownership must move to another account.
   ================================================================== */

import type { Env } from "./types";

const OWNER_KEY = "config:owner";

export async function ownerId(env: Env): Promise<string | null> {
  return env.KV.get(OWNER_KEY);
}

export async function setOwnerId(env: Env, id: number): Promise<void> {
  await env.KV.put(OWNER_KEY, String(id));
}

export async function isOwner(env: Env, telegramId: number): Promise<boolean> {
  const owner = await ownerId(env);
  if (!owner) return false;
  return owner === String(telegramId);
}

export async function claimOwner(env: Env, telegramId: number, code: string): Promise<"ok" | "bad-code"> {
  // The claim code is the proof of ownership: it registers the first owner
  // and can transfer ownership to a new account (after rotating the secret).
  if (code.trim() !== env.OWNER_CLAIM_CODE) return "bad-code";
  await setOwnerId(env, telegramId);
  return "ok";
}
