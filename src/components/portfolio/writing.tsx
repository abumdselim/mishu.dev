"use client";

import Link from "next/link";
import { usePortfolio, usePosts } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { ArrowUpRight } from "lucide-react";

export function Writing() {
  const { sections } = usePortfolio();
  const posts = usePosts();
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <section
      id="writing"
      className="scroll-mt-24 border-y border-border bg-muted/40"
      aria-label="Writing"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index={sections.writing.index}
          eyebrow={sections.writing.eyebrow}
          meta={sections.writing.meta}
          title={
            <>
              {sections.writing.title1}
              <br />
              {sections.writing.title2}
              <span className="text-outline">{sections.writing.title2Outline}</span>
            </>
          }
          description="Occasional writing on engineering, entrepreneurship and the space between the two."
        />

        {/* Featured essay — split spread */}
        <Reveal>
          <Link
            href={`/blog/${featured.slug}`}
            className="group grid gap-8 border border-border bg-background transition-colors duration-500 hover:border-foreground active:border-foreground lg:grid-cols-2"
          >
            <div className="relative h-36 overflow-hidden border-b border-border sm:h-44 lg:h-auto lg:border-b-0 lg:border-r">
              <div
                className={
                  "absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04] " +
                  ({
                    stripes: "pattern-stripes",
                    dots: "pattern-dots",
                    rings: "pattern-rings",
                    checker: "pattern-checker",
                    grid: "pattern-grid",
                    bars: "pattern-bars",
                    hatch: "pattern-hatch",
                  }[featured.pattern])
                }
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-5 left-6 [text-wrap:balance] font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground"
              >
                Featured — {featured.readTime} read
              </span>
            </div>
            <div className="flex flex-col justify-center p-8 md:p-12">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <span className="border border-border px-2.5 py-1">
                  {featured.tag}
                </span>
                <span>{featured.date}</span>
              </div>
              <h3 className="mt-6 font-display text-3xl font-semibold leading-[1.1] tracking-tight transition-transform duration-500 group-hover:translate-x-1.5 md:text-4xl">
                {featured.title}
              </h3>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                {featured.excerpt}
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium">
                Read the essay
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </Reveal>

        {/* Archive rows */}
        <div className="mt-14">
          {rest.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.05}>
              <Link
                href={`/blog/${post.slug}`}
                className="group grid gap-3 border-b border-border py-7 transition-colors duration-300 first:border-t hover:bg-background active:bg-background md:grid-cols-12 md:items-baseline md:gap-8 md:px-4"
              >
                <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-3">
                  <span>{post.date}</span>
                  <span aria-hidden="true" className="hidden h-px w-8 bg-border md:block" />
                  <span className="border border-border px-2.5 py-0.5 text-[9px]">
                    {post.tag}
                  </span>
                </div>
                <div className="md:col-span-8">
                  <h3 className="font-display text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5 md:text-2xl">
                    {post.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between md:col-span-1 md:justify-end">
                  <span className="font-mono text-[10px] text-muted-foreground md:hidden">
                    {post.readTime}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-sm text-muted-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-foreground"
                  >
                    →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
