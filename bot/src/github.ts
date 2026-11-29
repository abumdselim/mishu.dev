/* ==================================================================
   GITHUB — contents API client. The bot keeps content/portfolio.json
   and content/blog-posts.json in sync on main as the version history
   of live edits. GitHub is never required for the site to go live:
   the live copy always lands in KV first, GitHub sync is best-effort
   and retried automatically on the next content operation.
   ================================================================== */

import type { Env } from "./types";

const API = "https://api.github.com";

function headers(env: Env): Record<string, string> {
  return {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "mishu-bot",
  };
}

export type GhFile = { sha: string | null; text: string };

export async function ghGetFile(env: Env, path: string): Promise<GhFile | null> {
  try {
    const res = await fetch(`${API}/repos/${env.GITHUB_REPO}/contents/${path}?ref=${env.GITHUB_BRANCH}`, {
      headers: headers(env),
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      console.error(`ghGetFile ${path}: ${res.status}`);
      return null;
    }
    const json = (await res.json()) as { sha: string; content?: string; encoding?: string };
    const b64 = json.content ?? "";
    const text = json.encoding === "base64" ? atob(b64.replace(/\n/g, "")) : b64;
    return { sha: json.sha, text };
  } catch (err) {
    console.error(`ghGetFile ${path} error: ${String(err)}`);
    return null;
  }
}

export type GhCommitResult = { ok: boolean; sha?: string; error?: string };

export async function ghPutFile(
  env: Env,
  path: string,
  text: string,
  message: string
): Promise<GhCommitResult> {
  try {
    const existing = await ghGetFile(env, path);
    const res = await fetch(`${API}/repos/${env.GITHUB_REPO}/contents/${path}`, {
      method: "PUT",
      headers: headers(env),
      body: JSON.stringify({
        message,
        content: btoa(unescape(encodeURIComponent(text))),
        branch: env.GITHUB_BRANCH,
        sha: existing?.sha ?? undefined,
        committer: { name: env.GITHUB_AUTHOR_NAME, email: env.GITHUB_AUTHOR_EMAIL },
        author: { name: env.GITHUB_AUTHOR_NAME, email: env.GITHUB_AUTHOR_EMAIL },
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`ghPutFile ${path}: ${res.status} ${body.slice(0, 200)}`);
      return { ok: false, error: `GitHub ${res.status}` };
    }
    const json = (await res.json()) as { content?: { sha?: string }; commit?: { sha?: string } };
    return { ok: true, sha: json.commit?.sha ?? json.content?.sha };
  } catch (err) {
    console.error(`ghPutFile ${path} error: ${String(err)}`);
    return { ok: false, error: String(err).slice(0, 120) };
  }
}

export type GhCommit = { sha: string; message: string; date: string; author: string };

export async function ghRecentCommits(env: Env, limit = 5): Promise<GhCommit[]> {
  try {
    const res = await fetch(
      `${API}/repos/${env.GITHUB_REPO}/commits?sha=${env.GITHUB_BRANCH}&per_page=${limit}`,
      { headers: headers(env) }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      sha: string;
      commit: { message: string; author: { name: string; date: string } };
    }[];
    return json.map((c) => ({
      sha: c.sha.slice(0, 7),
      message: c.commit.message.split("\n")[0],
      date: c.commit.author.date,
      author: c.commit.author.name,
    }));
  } catch {
    return [];
  }
}

/* Timestamped trigger file commit — the reliable way to force a
   Workers Builds production rebuild from the bot (any repo change
   on the watched paths re-runs the build pipeline). */
export async function ghTriggerRebuild(env: Env): Promise<GhCommitResult> {
  const stamp = new Date().toISOString();
  return ghPutFile(env, ".build-trigger", `${stamp}\n`, `bot: rebuild trigger ${stamp}`);
}
