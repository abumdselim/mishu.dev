"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { BackToTop } from "@/components/portfolio/back-to-top";
import { SideRail } from "@/components/portfolio/side-rail";
import { Footer } from "@/components/portfolio/footer";
import { Reveal } from "@/components/portfolio/reveal";
import { usePosts } from "@/components/live-content";
import type { Post } from "@/lib/blog-posts";
import { CHAPTERS } from "@/lib/chapters";

/* ==================================================================
   CHAPTER VIEW — an inner page for one library chapter.
   Few words: chapter label, one-line description, the entry list
   (title, one-line excerpt, meta), or an honest empty state that
   points at the blog. Everything above the fold fits the corporate
   rhythm: white type on black, one accent per chapter.
   ================================================================== */

function EntryRow({ post }: { post: Post }) {
  return (
    <Reveal>
      <Link
        href={`/blog/${post.slug}`}
        className="group grid gap-3 border-b border-border py-7 transition-colors duration-300 first:border-t hover:bg-white/5 md:grid-cols-12 md:items-baseline md:gap-8 md:px-4"
      >
        <div className="md:col-span-7">
          <p className="font-display text-xl font-semibold leading-snug tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 md:text-2xl">
            {post.title}
          </p>
          <p className="mt-2 line-clamp-2 max-w-2xl text-[15px] leading-relaxed text-foreground/85">
            {post.excerpt}
          </p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-3">
          {post.date} · {post.readTime}
        </span>
        <span className="flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground md:hidden">
            {post.tag}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
          />
        </span>
      </Link>
    </Reveal>
  );
}

export function ChapterView({ slug }: { slug: string }) {
  const meta = CHAPTERS[slug];
  const posts = usePosts();
  const entries = React.useMemo(
    () => (posts ?? []).filter((p) => p.tag === meta?.tag),
    [posts, meta],
  );

  if (!meta) return null;

  return (
    <div id="top" className="flex min-h-svh flex-col">
      <Navbar />
      <BackToTop />
      <SideRail />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-5 py-28 md:px-8 md:py-36">
          <Reveal>
            <Link
              href="/#chapters"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
              All chapters
            </Link>
          </Reveal>

          <Reveal delay={0.06}>
            <h1
              className={`mt-10 font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[1.02] tracking-[-0.025em] ${meta.accent}`}
            >
              {meta.label}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {meta.description}
            </p>
          </Reveal>

          <div className="mt-14">
            {entries.length > 0 ? (
              entries.map((post) => <EntryRow key={post.slug} post={post} />)
            ) : (
              <Reveal delay={0.1}>
                <div className="border border-border px-8 py-12 text-center">
                  <p className="font-display text-xl font-semibold">
                    First entries are being written.
                  </p>
                  <p className="mt-3 text-[15px] text-foreground/85">
                    This chapter opens with the next batch — the published work lives on
                    the blog meanwhile.
                  </p>
                  <Link
                    href="/blog"
                    className="group mt-8 inline-flex items-center gap-2 bg-sun px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
                  >
                    Read the blog
                    <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
