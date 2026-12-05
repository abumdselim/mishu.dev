"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  FlaskConical,
  MessageCircle,
  Newspaper,
  Search,
} from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { chapters as staticChapters, type Chapter } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";

/* ==================================================================
   CHAPTERS — the one-line library strip.
   Case Studies · Research · Blog · Learn With Me · Findings · Opinions,
   each with its own icon and accent. Desktop: a single static row.
   Small screens: the line slides right-to-left (marquee, hover pauses).
   ================================================================== */

const ICONS = {
  briefcase: Briefcase,
  "flask-conical": FlaskConical,
  newspaper: Newspaper,
  "book-open": BookOpen,
  search: Search,
  "message-circle": MessageCircle,
} as const;

const ACCENT_TEXT: Record<string, string> = {
  flame: "text-flame",
  sun: "text-sun",
  volt: "text-volt",
  white: "text-white",
};

function ChapterItem({ chapter }: { chapter: Chapter }) {
  const Icon = ICONS[chapter.icon as keyof typeof ICONS] ?? Newspaper;
  return (
    <Link
      href={chapter.href}
      className="group flex shrink-0 items-center gap-2.5 px-5 py-5 transition-colors duration-300 hover:bg-white/5 md:px-6"
    >
      <Icon
        aria-hidden="true"
        className={`size-5 ${ACCENT_TEXT[chapter.accent] ?? "text-white"}`}
      />
      <span className="whitespace-nowrap font-display text-lg font-semibold tracking-tight">
        {chapter.label}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
      />
    </Link>
  );
}

export function Chapters() {
  const { sections, chapters: liveChapters } = usePortfolio();
  const heading = sections.chapters ?? sections.writing;
  /* Bot payloads may predate the strip — fall back to the build-time list */
  const items = liveChapters ?? staticChapters;

  const row = (hidden: boolean) => (
    <div aria-hidden={hidden} className="flex w-max">
      {items.map((c) => (
        <ChapterItem key={`${c.slug}-${hidden}`} chapter={c} />
      ))}
    </div>
  );

  return (
    <section id="chapters" className="scroll-mt-24" aria-label="Reading chapters">
      <div className="mx-auto w-full max-w-6xl px-5 pt-24 md:px-8 md:pt-32">
        <SectionHeading
          index={heading.index}
          eyebrow={heading.eyebrow}
          meta={heading.meta}
          title={
            <>
              {heading.title1}
              <br />
              {heading.title2}
              <span className="text-outline">{heading.title2Outline}</span>
            </>
          }
          description={heading.description}
        />
      </div>

      {/* Desktop — the whole library in one line */}
      <div className="mt-12 hidden border-y border-border lg:block">
        <div className="mx-auto flex w-full max-w-6xl justify-between px-5 md:px-8">
          {items.map((c) => (
            <ChapterItem key={c.slug} chapter={c} />
          ))}
        </div>
      </div>

      {/* Small screens — the same line, sliding right-to-left */}
      <div className="marquee mt-12 overflow-hidden border-y border-border lg:hidden">
        <div className="animate-marquee flex w-max">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
