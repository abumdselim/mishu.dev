/* ==================================================================
   POSTS COMMANDS — full blog lifecycle: list, show, publish (guided),
   field edits, block replacement, delete. Posts go live instantly via
   KV and are committed to content/blog-posts.json.
   ================================================================== */

import { getPosts, savePosts } from "../content";
import type { BotContext, SessionState } from "../types";
import { bold, code, escapeHtml } from "../types";

type PostLike = Record<string, unknown> & { slug: string; title: string };

const PATTERNS = ["stripes", "dots", "rings", "checker", "grid", "bars", "hatch"];

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function niceDate(): { date: string; isoDate: string } {
  const now = new Date();
  const date = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return { date, isoDate: now.toISOString().slice(0, 10) };
}

function estimateReadTime(blocks: unknown[]): string {
  let words = 0;
  for (const b of blocks) {
    const t = (b as { text?: string; items?: string[] }).text;
    if (t) words += t.split(/\s+/).length;
    const items = (b as { items?: string[] }).items;
    if (items) for (const it of items) words += it.split(/\s+/).length;
  }
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

/** Convert plain text with light markup into post blocks.
    "# " heading, "> " quote, "- " list item (grouped), else paragraph. */
export function textToBlocks(text: string): Record<string, unknown>[] {
  const blocks: Record<string, unknown>[] = [];
  const lines = text.split("\n");
  let listItems: string[] = [];
  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: "list", items: listItems });
      listItems = [];
    }
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith("# ")) {
      flushList();
      blocks.push({ type: "h2", text: line.slice(2) });
    } else if (line.startsWith("> ")) {
      flushList();
      blocks.push({ type: "quote", text: line.slice(2) });
    } else if (line.startsWith("- ")) {
      listItems.push(line.slice(2));
    } else {
      flushList();
      blocks.push({ type: "p", text: line });
    }
  }
  flushList();
  return blocks;
}

function postSummary(p: PostLike): string {
  return `${code(escapeHtml(p.slug))} — ${escapeHtml(String(p.title))} (${escapeHtml(String(p.date ?? ""))})`;
}

export async function cmdPosts(ctx: BotContext): Promise<void> {
  const parts = ctx.args.trim().split(/\s+/);
  const op = parts[0] ?? "";

  if (!op || op === "list") {
    const { data } = await getPosts(ctx.env);
    const posts = (data.posts ?? []) as PostLike[];
    await ctx.tg.sendMessage(
      ctx.chatId,
      posts.length
        ? `${bold("Blog posts")}\n${posts.map(postSummary).join("\n")}\n\n${code("/posts show <slug>")} — read one\n${code("/posts new")} — publish a new post`
        : "No posts yet. Use /posts new to publish the first one."
    );
    return;
  }

  if (op === "show") {
    const slug = parts[1] ?? "";
    const { data } = await getPosts(ctx.env);
    const posts = (data.posts ?? []) as PostLike[];
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      await ctx.tg.sendMessage(ctx.chatId, `No post with slug ${code(slug)}.`);
      return;
    }
    const body = JSON.stringify(post, null, 2);
    await ctx.tg.sendMessage(ctx.chatId, `${bold(escapeHtml(String(post.title)))}\n\n${code(body.slice(0, 3800))}`);
    return;
  }

  if (op === "new") {
    await ctx.session.set({
      flow: "post-new",
      step: "title",
      data: { blocks: [] },
    });
    await ctx.tg.sendMessage(
      ctx.chatId,
      [
        bold("New post — step 1 of 4"),
        "Send the title.",
        "",
        "Light markup you can use in the body later:",
        `${code("# Heading")} — section heading`,
        `${code("> Quote")} — blockquote`,
        `${code("- Item")} — list entry`,
        "Anything else is a paragraph. Send /cancel to abort.",
      ].join("\n")
    );
    return;
  }

  if (op === "set") {
    // /posts set <slug> <field> <value>
    const rest = ctx.args.trim().slice(op.length).trim();
    const m = rest.match(/^(\S+)\s+(title|excerpt|tag|readTime|pattern|date)\s+([\s\S]+)$/);
    if (!m) {
      await ctx.tg.sendMessage(
        ctx.chatId,
        `Usage: ${code("/posts set <slug> <title|excerpt|tag|readTime|pattern|date> <value>")}`
      );
      return;
    }
    const [, slug, field, value] = m;
    const { data } = await getPosts(ctx.env);
    const posts = (data.posts ?? []) as PostLike[];
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      await ctx.tg.sendMessage(ctx.chatId, `No post with slug ${code(slug)}.`);
      return;
    }
    if (field === "pattern" && !PATTERNS.includes(value.trim())) {
      await ctx.tg.sendMessage(ctx.chatId, `Pattern must be one of: ${PATTERNS.join(", ")}`);
      return;
    }
    post[field] = value.trim();
    const res = await savePosts(ctx.env, posts as Record<string, unknown>[], `update post ${slug} ${field}`);
    await ctx.tg.sendMessage(
      ctx.chatId,
      `${bold("Live update applied.")}\n${code(slug)}.${field} updated. Site is serving it now. ${res.syncOk ? "GitHub mirror committed." : "GitHub mirror queued."}`
    );
    return;
  }

  if (op === "blocks") {
    const slug = parts[1] ?? "";
    const { data } = await getPosts(ctx.env);
    const posts = (data.posts ?? []) as PostLike[];
    if (!posts.find((p) => p.slug === slug)) {
      await ctx.tg.sendMessage(ctx.chatId, `No post with slug ${code(slug)}.`);
      return;
    }
    await ctx.session.set({ flow: "post-blocks", step: "await-text", data: { slug } });
    await ctx.tg.sendMessage(
      ctx.chatId,
      `${bold("Replace body of")} ${code(escapeHtml(slug))}\nSend the full body (markup: ${code("# h2")}, ${code("> quote")}, ${code("- list")}, else paragraph). It replaces all existing blocks. Send /cancel to abort.`
    );
    return;
  }

  if (op === "delete") {
    const slug = parts[1] ?? "";
    const { data } = await getPosts(ctx.env);
    const posts = (data.posts ?? []) as PostLike[];
    if (!posts.find((p) => p.slug === slug)) {
      await ctx.tg.sendMessage(ctx.chatId, `No post with slug ${code(slug)}.`);
      return;
    }
    await ctx.session.set({ flow: "confirm-delete-post", step: "await-confirm", data: { slug } });
    await ctx.tg.sendMessage(ctx.chatId, `${bold("Confirm deletion")}\nDelete ${code(escapeHtml(slug))} permanently? Reply ${code("YES")} to delete or /cancel.`);
    return;
  }

  await ctx.tg.sendMessage(ctx.chatId, `Unknown subcommand. Use ${code("/posts list|show|new|set|blocks|delete")}.`);
}

/* ------------------------- flow handlers ------------------------- */

export async function handlePostNewFlow(ctx: BotContext, session: SessionState): Promise<void> {
  const step = session.step;
  const data = (session.data ?? {}) as Record<string, unknown>;
  const { env, tg } = ctx;

  if (step === "title") {
    const title = ctx.msg.text?.trim() ?? "";
    if (!title) return;
    await ctx.session.set({ step: "excerpt", data: { ...data, title } });
    await tg.sendMessage(ctx.chatId, `${bold("Step 2 of 4 — excerpt")}\nSend a one or two sentence summary.`);
    return;
  }
  if (step === "excerpt") {
    await ctx.session.set({ step: "tag", data: { ...data, excerpt: ctx.msg.text?.trim() ?? "" } });
    await tg.sendMessage(ctx.chatId, `${bold("Step 3 of 4 — tag")}\nSend a category tag (e.g. Engineering, Ventures, Notes).`);
    return;
  }
  if (step === "tag") {
    await ctx.session.set({ step: "blocks", data: { ...data, tag: ctx.msg.text?.trim() ?? "Notes" } });
    await tg.sendMessage(
      ctx.chatId,
      `${bold("Step 4 of 4 — body")}\nSend the post body (one or several messages). Send ${code("/done")} when finished.`
    );
    return;
  }
  if (step === "blocks") {
    const blocks = textToBlocks(ctx.msg.text ?? "");
    const existing = (data.blocks as Record<string, unknown>[]) ?? [];
    await ctx.session.set({ step: "blocks", data: { ...data, blocks: [...existing, ...blocks] } });
    await tg.sendMessage(ctx.chatId, `Captured ${blocks.length} block(s). Send more or ${code("/done")} to publish.`);
    return;
  }
}

export async function finishPostNew(ctx: BotContext, session: SessionState): Promise<void> {
  const data = (session.data ?? {}) as Record<string, unknown>;
  const title = String(data.title ?? "Untitled");
  const blocks = (data.blocks as Record<string, unknown>[]) ?? [];
  if (!blocks.length) {
    await ctx.tg.sendMessage(ctx.chatId, "No body captured yet. Send the body text or /cancel.");
    return;
  }
  const { env, tg } = ctx;
  const { data: postsData } = await getPosts(env);
  const posts = (postsData.posts ?? []) as PostLike[];
  let slug = slugify(title) || `post-${Date.now()}`;
  while (posts.some((p) => p.slug === slug)) slug = `${slug}-${posts.length + 1}`;
  const { date, isoDate } = niceDate();
  const post = {
    slug,
    title,
    excerpt: String(data.excerpt ?? ""),
    date,
    isoDate,
    readTime: estimateReadTime(blocks),
    tag: String(data.tag ?? "Notes"),
    pattern: PATTERNS[posts.length % PATTERNS.length],
    blocks,
  };
  posts.push(post as unknown as PostLike);
  const res = await savePosts(env, posts as Record<string, unknown>[], `publish post "${slug}"`);
  await ctx.session.clear();
  await tg.sendMessage(
    ctx.chatId,
    [
      bold("Post published."),
      `${code(env.SITE_URL + "/blog/" + slug)}`,
      "",
      "The journal list on the homepage shows it immediately. The dedicated /blog/" + slug + " page appears within 2-3 minutes, once the automatic build has baked the new route.",
      res.syncOk ? "GitHub mirror committed." : "GitHub mirror queued (will retry automatically).",
    ].join("\n")
  );
}

export async function handlePostBlocksFlow(ctx: BotContext, session: SessionState): Promise<void> {
  const slug = String((session.data ?? {}).slug ?? "");
  const blocks = textToBlocks(ctx.msg.text ?? "");
  const { env, tg } = ctx;
  const { data: postsData } = await getPosts(env);
  const posts = (postsData.posts ?? []) as PostLike[];
  const post = posts.find((p) => p.slug === slug);
  if (!post) {
    await ctx.session.clear();
    await tg.sendMessage(ctx.chatId, "Post no longer exists.");
    return;
  }
  post.blocks = blocks as never;
  post.readTime = estimateReadTime(blocks);
  const res = await savePosts(env, posts as Record<string, unknown>[], `replace blocks of ${slug}`);
  await ctx.session.clear();
  await tg.sendMessage(
    ctx.chatId,
    `${bold("Body replaced.")}\n${blocks.length} block(s) now live on ${code(env.SITE_URL + "/blog/" + slug)}. ${res.syncOk ? "GitHub mirror committed." : "GitHub mirror queued."}`
  );
}

export async function confirmDeletePost(ctx: BotContext): Promise<void> {
  const sess = await ctx.session.get();
  const slug = String((sess.data ?? {}).slug ?? "");
  const { env, tg } = ctx;
  const { data: postsData } = await getPosts(env);
  const posts = (postsData.posts ?? []) as PostLike[];
  const filtered = posts.filter((p) => p.slug !== slug);
  const res = await savePosts(env, filtered as Record<string, unknown>[], `delete post "${slug}"`);
  await ctx.session.clear();
  await tg.sendMessage(
    ctx.chatId,
    `${bold("Post deleted.")}\n${code(slug)} removed from the live site. ${res.syncOk ? "GitHub mirror committed." : "GitHub mirror queued."}\nNote: the /blog/${escapeHtml(slug)} route disappears after the next automatic build.`
  );
}
