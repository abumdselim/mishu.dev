import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { posts, getAdjacentPosts } from "@/lib/blog-posts";
import { BlogPostView } from "@/components/blog/blog-post-view";

/* Static generation of every baked post. Posts published later from
   Telegram get their route after the next automatic build; until then
   the live copy is visible on the homepage journal immediately. */
export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: `${post.title} | Mishu`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const { next } = getAdjacentPosts(slug);

  /* The static post renders server-side (SEO, instant paint); the client
     view swaps in the live version when the bot has edited it. */
  return <BlogPostView slug={slug} staticPost={post} staticNext={next} />;
}
