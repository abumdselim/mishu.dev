"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { posts } from "@/lib/blog-posts";
import { IntacticIconMark } from "@/components/icons/intactic-mark";
import { EASE } from "./reveal";

/* ==================================================================
   HERO — the sliding ledger
   Full-viewport dark stage: bright white Poppins headline, flame-orange
   CTA, and two rows of floating slides (white borders, zero radius)
   drifting in opposite directions. The slides ARE the hero content:
   the latest essay, the current venture, direct CTAs, Learn-with-me.
   Flat colors only — no gradients, no shadows, anywhere.
   ================================================================== */

/* Staggered masked-line reveal — each line rises out of its own clip.
   Reduced motion: fade in place, no travel. */
function MaskedLine({
  children,
  delay,
  reduce,
  className,
}: {
  children: React.ReactNode;
  delay: number;
  reduce: boolean;
  className?: string;
}) {
  return (
    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
      <motion.span
        initial={reduce ? { opacity: 0 } : { y: "110%", opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
        className={"block will-change-transform " + (className ?? "")}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* Slide chrome — white hairline border, zero radius, flat ink surface.
   Hover flips the whole slide to white-on-black: loud, instant, flat. */
const SLIDE =
  "group/slide relative flex items-stretch overflow-hidden border border-white bg-[#0B0B0B] text-white transition-colors duration-300 hover:bg-white hover:text-black";

const SLIDE_LABEL =
  "font-mono text-[10px] uppercase tracking-[0.25em] opacity-70";

const chip =
  "inline-flex items-center gap-2 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300";

/* One marquee row: the slide list rendered twice for a seamless loop,
   drifting right-to-left (or back). Hover holds the row still. */
function SlideRow({
  reverse = false,
  label,
  items,
}: {
  reverse?: boolean;
  label: string;
  items: React.ReactNode;
}) {
  const copy = (hidden: boolean) => (
    <div
      aria-hidden={hidden}
      className="flex w-max items-stretch gap-4 pr-4"
    >
      {items}
    </div>
  );
  return (
    <div className="marquee group relative overflow-hidden" aria-label={label}>
      <div
        className={
          "flex w-max items-stretch " +
          (reverse ? "animate-marquee-reverse" : "animate-marquee")
        }
      >
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}

/* Essay slide — pattern plate as the thumbnail + the post's own title */
function EssaySlide({
  slug,
  title,
  tag,
  pattern,
  date,
}: {
  slug: string;
  title: string;
  tag: string;
  pattern: string;
  date: string;
}) {
  return (
    <Link
      href={`/blog/${slug}`}
      className={SLIDE + " w-[320px] sm:w-[380px]"}
    >
      {/* Thumbnail plate — the post's monochrome pattern */}
      <div
        className={`relative w-28 shrink-0 border-r border-white/15 ${pattern} sm:w-36`}
      >
        <span className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">
          Post
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 px-5">
        <div className="flex items-center gap-3">
          <span className={SLIDE_LABEL}>{tag}</span>
          <span aria-hidden="true" className="h-px flex-1 bg-white/15" />
          <span className={SLIDE_LABEL}>{date}</span>
        </div>
        <p className="line-clamp-2 font-display text-lg font-semibold leading-snug sm:text-xl">
          {title}
        </p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] opacity-80">
          Read the essay
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-300 group-hover/slide:-translate-y-0.5 group-hover/slide:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

/* Current venture slide — what is being built right now */
function VentureSlide({
  name,
  tagline,
  href,
}: {
  name: string;
  tagline: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={SLIDE + " w-[320px] sm:w-[400px]"}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 px-6">
        <div className="flex items-center gap-3">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-flame" />
          </span>
          <span className={SLIDE_LABEL}>Now building</span>
        </div>
        <div className="flex items-center gap-3">
          <IntacticIconMark size={30} className="shrink-0" />
          <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {name}
          </p>
        </div>
        <p className="line-clamp-1 text-sm opacity-80">{tagline}</p>
      </div>
      <div className="grid w-14 shrink-0 place-items-center border-l border-white/15">
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 transition-transform duration-300 group-hover/slide:-translate-y-0.5 group-hover/slide:translate-x-0.5"
        />
      </div>
    </a>
  );
}

/* Text slide with a CTA chip — loud type, one action, nothing else */
function TextSlide({
  eyebrow,
  statement,
  cta,
  href,
  chipClass,
  external = false,
}: {
  eyebrow: string;
  statement: string;
  cta: string;
  href: string;
  chipClass: string;
  external?: boolean;
}) {
  const inner = (
    <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 px-6 py-6">
      <span className={SLIDE_LABEL}>{eyebrow}</span>
      <p className="max-w-[26ch] font-display text-xl font-semibold leading-snug sm:text-2xl">
        {statement}
      </p>
      <span className={chip + " " + chipClass + " w-fit"}>
        {cta}
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </span>
    </div>
  );
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={SLIDE + " w-[300px] sm:w-[360px]"}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={SLIDE + " w-[300px] sm:w-[360px]"}>
      {inner}
    </Link>
  );
}

export function Hero() {
  const { heroIntro, ventures, sections } = usePortfolio();
  const reduce = useReducedMotion() ?? false;

  const lines = heroIntro.aliasLines;
  const subline = heroIntro.subline;
  const latest = posts[0];
  const intactic = ventures.find((v) => v.slug === "intactic");

  /* The floating dossier — row one drifts left, row two drifts right */
  const rowOne = React.useMemo(
    () => (
      <>
        {latest ? (
          <EssaySlide
            slug={latest.slug}
            title={latest.title}
            tag={latest.tag}
            pattern={`pattern-${latest.pattern}`}
            date={latest.date}
          />
        ) : null}
        {intactic ? (
          <VentureSlide
            name={intactic.name}
            tagline={intactic.tagline}
            href={intactic.href || "https://intactic.net"}
          />
        ) : null}
        <TextSlide
          eyebrow="Status"
          statement="Open for select work."
          cta={heroIntro.cta.secondary}
          href={heroIntro.cta.secondaryHref}
          chipClass="bg-flame"
        />
      </>
    ),
    [latest, intactic, heroIntro.cta],
  );

  const rowTwo = React.useMemo(
    () => (
      <>
        <TextSlide
          eyebrow="Learn with me"
          statement="Engineering notes and essays, written to be useful."
          cta="Start learning"
          href="/#writing"
          chipClass="bg-sun"
        />
        <TextSlide
          eyebrow={sections.ventures.eyebrow}
          statement="The ventures behind the work."
          cta={heroIntro.cta.primary}
          href={heroIntro.cta.primaryHref}
          chipClass="bg-volt"
        />
        <TextSlide
          eyebrow="The vision"
          statement="What comes after software."
          cta="See the vision"
          href="/#about"
          chipClass="bg-white"
        />
      </>
    ),
    [sections.ventures.eyebrow, heroIntro.cta],
  );

  return (
    <section
      className="noise relative flex min-h-svh flex-col overflow-hidden"
      aria-label="Introduction"
    >
      <div className="bg-grid absolute inset-0" aria-hidden="true" />

      {/* Headline zone */}
      <div className="relative z-[2] mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-12 pt-32 md:px-8 md:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
          className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-3"
        >
          <span className="inline-flex items-center gap-2 border border-white bg-background/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-foreground">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            {heroIntro.cta.status}
          </span>
        </motion.div>

        <h1
          className="font-display text-[clamp(2.75rem,6.6vw,5.5rem)] font-bold leading-[1.04] tracking-[-0.03em]"
          aria-label={lines.join(" ")}
        >
          <MaskedLine delay={0.35} reduce={reduce}>
            {lines[0]}
          </MaskedLine>
          <MaskedLine delay={0.47} reduce={reduce} className="text-outline">
            {lines[1]}
          </MaskedLine>
        </h1>

        {subline ? (
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
            className="mt-7 max-w-2xl text-[15px] font-medium leading-relaxed text-muted-foreground md:text-base"
          >
            {subline}
          </motion.p>
        ) : null}

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.95, ease: EASE }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href={heroIntro.cta.primaryHref}
              className="group inline-flex items-center gap-2 bg-flame px-7 py-3.5 text-sm font-semibold text-black transition-colors duration-300 hover:bg-white hover:text-black"
            >
              {heroIntro.cta.primary}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href={heroIntro.cta.secondaryHref}
              className="group inline-flex items-center gap-2 bg-volt px-7 py-3.5 text-sm font-semibold text-black transition-colors duration-300 hover:bg-white hover:text-black"
            >
              {heroIntro.cta.secondary}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Sliding ledger — two rows, opposite directions */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
        className="relative z-[2] flex flex-col gap-4 pb-6"
      >
        <SlideRow label="Latest essay, current venture and status" items={rowOne} />
        <SlideRow reverse label="Learning, ventures and vision" items={rowTwo} />
      </motion.div>

      {/* Bottom bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.05, ease: EASE }}
        className="relative z-[2] mx-auto w-full max-w-6xl px-5 pb-6 md:px-8"
      >
        <div className="flex items-center justify-between border-t border-white/25 pt-4">
          <a
            href="#about"
            className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-foreground transition-colors hover:text-flame"
          >
            {heroIntro.cta.scrollLabel}
            <ArrowDown className="size-3.5 animate-bounce" />
          </a>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-foreground/90 sm:block">
            {heroIntro.cta.status} — {new Date().getFullYear()}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
