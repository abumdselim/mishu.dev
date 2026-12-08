"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { posts } from "@/lib/blog-posts";
import { IntacticIconMark } from "@/components/icons/intactic-mark";
import { EASE } from "./reveal";

/* ==================================================================
   HERO — the three-act stage
   Full-viewport near-black stage (#020202): a philosophical identity
   sequence plays across three acts, then the ledger of slides below.
   ACT I  — "I'm" + personas, one masked line at a time, with a
            self-aware wink at the end (the lowercase "a bad guy").
   ACT II — "A SELF DECLARED" connector + a flame-orange cycling
            roll of titles (Developer → … → Intellectual).
   ACT III— everything dissolves; centered, the finale:
            "I'm the one who knocks!" — the resting state.
   Flat colors only — no gradients, no shadows, anywhere.
   ================================================================== */

/* Personas/titles live in portfolio.json, but a live KV payload from the
   bot may predate them (the vision-section pattern): fall back so the
   sequence always plays, never renders empty. */
const PERSONA_FALLBACK = [
  "A Wanderer",
  "A Pied Crested Cuckoo",
  "A bird",
  "A chaos lover",
  "A good guy",
  "a bad guy",
];
const TITLE_FALLBACK = [
  "Developer",
  "Engineer",
  "Entrepreneur",
  "Philosopher",
  "Author",
  "Artist",
  "Intellectual",
];
const FINALE_FALLBACK = { before: "I'm the one who", accent: "knocks!" };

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

  /* Live KV payloads predate the three-act fields — same fallback as the
     vision section: the sequence always plays, never renders empty. */
  const personas = heroIntro.personas?.length ? heroIntro.personas : PERSONA_FALLBACK;
  const titles = heroIntro.titles?.length ? heroIntro.titles : TITLE_FALLBACK;
  const finale = heroIntro.finale ?? FINALE_FALLBACK;

  const subline = heroIntro.subline;
  const latest = posts[0];
  const intactic = ventures.find((v) => v.slug === "intactic");

  /* ---- Three-act choreography -------------------------------------
     A single timeline drives the whole sequence; phases are derived
     values, never independent timers. Under reduced motion every act
     still runs (it is text, not travel) but masked lines fade instead
     of rising, and the final act lands without scaling. */
  const personaStep = 1.05; // seconds each persona line stays up
  const personaDur = 0.62; // masked-rise duration
  const actOne = 0.35; // I'm lands
  const [act, setAct] = React.useState<1 | 2 | 3>(1);
  const [personasIdx, setPersonasIdx] = React.useState(0);
  const [titleIdx, setTitleIdx] = React.useState(0);

  React.useEffect(() => {
    /* The timeline runs under reduced motion too: every line then FADES
       in place (the `reduce ?` branches in the JSX) instead of rising —
       the text progression is content, not motion, and the finale lands
       without scaling. */
    const timers: number[] = [];
    const at = (s: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, s * 1000));

    // ACT I — each persona rises, holds, leaves; last one holds longer
    personas.forEach((_, i) => {
      at(actOne + 0.55 + i * personaStep, () => setPersonasIdx(i + 1));
    });
    // ACT II — begins after the last persona has held ~1.6s
    const actTwo =
      actOne + 0.55 + personas.length * personaStep + 0.55;
    at(actTwo, () => setAct(2));
    // titles cycle inside act II, ~0.95s each
    titles.forEach((_, i) => {
      at(actTwo + 0.9 + i * 0.95, () => setTitleIdx(i + 1));
    });
    // ACT III — after the titles have played ~1.6s more
    at(actTwo + 0.9 + titles.length * 0.95 + 0.65, () => setAct(3));
    return () => timers.forEach(clearTimeout);
  }, [reduce, personas.length, titles.length]);

  /* Derived: which persona line is visible (one at a time). Under
     reduce, all acts are laid out but transitions are fades. */
  const persona = personas[Math.min(personasIdx, personas.length - 1)];
  const personaDone = personasIdx >= personas.length; // last line held
  const title = titles[Math.min(titleIdx, titles.length - 1)];

  /* ------------------------------------------------------------------
     The floating dossier — row one drifts left, row two drifts right */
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
          href="/#collaborate"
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
          href="/chapters/learn-with-me"
          chipClass="bg-sun"
        />
        <TextSlide
          eyebrow={sections.ventures.eyebrow}
          statement="The ventures behind the work."
          cta={heroIntro.cta.primary}
          href="/#working-now"
          chipClass="bg-volt"
        />
        <TextSlide
          eyebrow="The vision"
          statement="What comes after software."
          cta="See the vision"
          href="/#vision"
          chipClass="bg-white"
        />
      </>
    ),
    [sections.ventures.eyebrow, heroIntro.cta],
  );

  return (
    <section
      /* Near-black stage — one notch deeper than the page background
         (#050505) so the hero reads as its own dark room. */
      className="noise relative flex min-h-svh flex-col overflow-hidden bg-[#020202] text-foreground"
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
          <span className="inline-flex items-center gap-2 border border-white/90 bg-[#020202]/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-foreground">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            {heroIntro.cta.status}
          </span>
        </motion.div>

        {/* The three-act stage. The h1 inside owns a fixed min-height
            (measured to cover the tallest act), so the ledger below never
            shifts at any act transition. */}
        <div className="flex flex-col justify-start">
            {/* Every act renders inside the SAME fixed-height box: h1 has a
                measured min-height that covers the tallest act (a wrapped
                2-line persona on mobile, the 3-line Act II on desktop), so
                no act transition ever moves the ledger below. The finale
                centers itself absolutely inside the same box. Subline is
                never unmounted — in Act III it just fades to opacity 0, so
                its height is retained too. */}
            <h1 className="relative block min-h-[9.5rem] md:min-h-[14rem] font-display text-[clamp(2.6rem,6.4vw,5.25rem)] font-bold leading-[1.05] tracking-[-0.03em]"
            aria-label={["I'm", ...personas, "A self declared", ...titles, `${finale.before} ${finale.accent}`].join(" ")}
          >
            {/* ACT III — the resting state: centered finale, the only
                absolutely-positioned child (center of the fixed box). */}
            {act === 3 ? (
              <motion.span
                key="finale"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, ease: EASE }}
                className="absolute inset-0 flex items-center justify-center text-center"
                style={!reduce ? { textWrap: "balance" } : undefined}
              >
                <span className="text-balance">
                  {finale.before}{" "}
                  <span className="text-flame">{finale.accent}</span>
                </span>
              </motion.span>
            ) : (
              <>
                {/* ACT II — self-declaration: connector + cycling title. */}
                <AnimatePresence mode="wait">
                  {act === 2 ? (
                    <motion.span
                      key="act2"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduce ? 0 : -10 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="block"
                    >
                      <span className="text-outline">I&apos;m</span>
                      <span className="mt-3 block font-mono text-[clamp(0.85rem,1.6vw,1.05rem)] font-medium uppercase tracking-[0.3em] text-foreground/70">
                        A self declared
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={title}
                          initial={reduce ? { opacity: 0 } : { opacity: 0, y: "60%" }}
                          animate={{ opacity: 1, y: "0%" }}
                          exit={{ opacity: 0, y: reduce ? 0 : "-60%" }}
                          transition={{ duration: 0.5, ease: EASE }}
                          className="mt-2 block text-flame"
                        >
                          {title}
                        </motion.span>
                      </AnimatePresence>
                    </motion.span>
                  ) : (
                    /* ACT I — the persona ledger: one line at a time. */
                    <motion.span
                      key="act1"
                      initial={false}
                      animate={{ opacity: 1 }}
                      className="block"
                    >
                      <span className="text-outline">I&apos;m</span>
                      <span className="mt-3 block overflow-hidden">
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={persona}
                            initial={reduce ? { opacity: 0 } : { y: "110%", opacity: 0 }}
                            animate={{ y: "0%", opacity: 1 }}
                            exit={reduce ? { opacity: 0 } : { y: "-110%", opacity: 0 }}
                            transition={{
                              y: { duration: personaDur, ease: EASE },
                              opacity: { duration: 0.3 },
                            }}
                            className={
                              "block will-change-transform " +
                              /* the lowercase entry is the wink — it earns
                                 an outline instead of solid white */
                              (persona === "a bad guy" ? "text-outline" : "")
                            }
                          >
                            {persona}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </h1>

          {/* Subline stays mounted in every act; in the finale it only
              fades out — its box never collapses, so the CTA row and the
              ledger below never shift upward. */}
          <motion.p
            aria-hidden={act === 3}
            initial={{ opacity: 0, y: 18 }}
            animate={act === 3 ? { opacity: 0 } : reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: act === 3 ? 0 : 0.75, ease: EASE }}
            className="mt-7 max-w-2xl text-[15px] font-medium leading-relaxed text-muted-foreground md:text-base"
          >
            {subline}
          </motion.p>
        </div>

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
