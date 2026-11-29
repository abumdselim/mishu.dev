"use client";

/* ==================================================================
   BLOG POST VIEW — client-rendered article body that resolves the post
   from live content first (Telegram edits appear without a rebuild)
   and falls back to the build-time static post. The server page still
   renders the static post for SEO and instant first paint.
   ================================================================== */

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Post } from "@/lib/blog-posts";
import { usePortfolio, usePosts } from "@/components/live-content";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/footer";
import { Reveal } from "@/components/portfolio/reveal";
import { Corners } from "@/components/portfolio/corners";

const patternClass: Record<string, string> = {
  stripes: "pattern-stripes",
  dots: "pattern-dots",
  rings: "pattern-rings",
  checker: "pattern-checker",
  grid: "pattern-grid",
  bars: "pattern-bars",
  hatch: "pattern-hatch",
};

export function BlogPostView({
  slug,
  staticPost,
  staticNext,
}: {
  slug: string;
  staticPost: Post;
  staticNext?: Post;
}) {
  const posts = usePosts();
  const { profile } = usePortfolio();

  const post = posts.find((p) => p.slug === slug) ?? staticPost;
  const idx = posts.findIndex((p) => p.slug === slug);
  const next = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : staticNext;

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />

      <main className="flex-1 pt-16">
        {/* Article header */}
        <article>
          <header className="mx-auto w-full max-w-3xl px-5 pb-12 pt-14 md:pt-20">
            <Reveal y={16}>
              <div className="flex items-center justify-between">
                <Link
                  href="/#writing"
                  className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">
                    ←
                  </span>
                  The journal
                </Link>
                <span className="border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {post.tag}
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="mt-10 font-display text-balance text-[clamp(2.2rem,5.5vw,3.8rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
                {post.title}
              </h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                <span>{post.date}</span>
                <span aria-hidden="true" className="h-3 w-px bg-border" />
                <span>{post.readTime} read</span>
                <span aria-hidden="true" className="h-3 w-px bg-border" />
                <span>By {profile.name}</span>
              </div>
            </Reveal>
          </header>

          {/* Article plate */}
          <div className="mx-auto w-full max-w-3xl px-5">
            <Reveal>
              <div className="relative">
                <Corners />
                <div
                  className={"h-44 border border-border md:h-52 " + patternClass[post.pattern]}
                  aria-hidden="true"
                />
              </div>
            </Reveal>
          </div>

          {/* Body */}
          <div className="mx-auto w-full max-w-2xl px-5 py-16 md:py-20">
            {post.blocks.map((block, i) => {
              if (block.type === "h2") {
                return (
                  <Reveal key={i}>
                    <h2 className="mb-6 mt-14 font-display text-2xl font-semibold tracking-tight md:text-[1.7rem]">
                      {block.text}
                    </h2>
                  </Reveal>
                );
              }
              if (block.type === "quote") {
                return (
                  <Reveal key={i}>
                    <blockquote className="my-12 border-y border-border py-10 text-center">
                      <p className="font-display text-xl font-medium leading-relaxed tracking-tight md:text-2xl">
                        “{block.text}”
                      </p>
                    </blockquote>
                  </Reveal>
                );
              }
              if (block.type === "list") {
                return (
                  <Reveal key={i}>
                    <ul className="my-8 flex flex-col gap-3.5">
                      {block.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-4 text-[16px] leading-[1.8] text-foreground/90"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[0.75em] h-px w-5 shrink-0 bg-foreground/50"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              }
              return (
                <Reveal key={i}>
                  <p
                    className={
                      "text-[17px] leading-[1.9] text-foreground/90 " +
                      (i > 0 && post.blocks[i - 1].type === "p" ? "mt-6" : "")
                    }
                  >
                    {block.text}
                  </p>
                </Reveal>
              );
            })}

            {/* Author plate */}
            <Reveal>
              <div className="relative mt-16">
                <Corners />
                <div className="grid gap-5 border border-border p-7 sm:grid-cols-[auto_1fr] sm:items-center">
                  <span className="grid size-14 place-items-center rounded-md bg-foreground font-mono text-sm font-semibold text-background">
                    {profile.initials}
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                      Written by
                    </p>
                    <p className="mt-1.5 font-display text-lg font-semibold tracking-tight">
                      {profile.name}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {profile.role} — {profile.currently}. Writing from{" "}
                      {profile.location}.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </article>

        {/* Next post */}
        {next ? (
          <section className="border-t border-border">
            <div className="mx-auto w-full max-w-3xl px-5 py-16 md:py-20">
              <Reveal>
                <Link
                  href={`/blog/${next.slug}`}
                  className="group flex items-center justify-between gap-6 border border-border p-7 transition-colors duration-500 hover:border-foreground md:p-9"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                      Next in the journal
                    </p>
                    <p className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">
                      {next.title}
                    </p>
                    <p className="mt-2 hidden text-sm text-muted-foreground md:block">
                      {next.excerpt}
                    </p>
                  </div>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                    <ArrowUpRight className="size-5" />
                  </span>
                </Link>
              </Reveal>
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
