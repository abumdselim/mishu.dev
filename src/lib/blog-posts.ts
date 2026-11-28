/* ==================================================================
   BLOG POSTS — types and helpers live here, the content lives in
   content/blog-posts.json (managed by @the1dererbot, the personal bot).
   ================================================================== */

import data from "../../content/blog-posts.json";

export type PostBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readTime: string;
  tag: string;
  pattern: "stripes" | "dots" | "rings" | "checker" | "grid" | "bars" | "hatch";
  blocks: PostBlock[];
};

export const posts: Post[] = data.posts as Post[];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): { next?: Post; prev?: Post } {
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    next: i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined,
    prev: i > 0 ? posts[i - 1] : undefined,
  };
}
