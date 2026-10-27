"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { heroIntro, heroPlate, profile } from "@/lib/portfolio-data";
import { EASE } from "./reveal";
import { Corners } from "./corners";

/* The headline sequence — line 2's tail ("Pied Crested Cuckoo") sings in maroon. */
const HEADLINE_LINES: { text: string; accentFrom?: number }[] = [
  { text: heroIntro.aliasLines[0] },
  { text: heroIntro.aliasLines[1], accentFrom: 5 },
];

/* Typewriter headline — ONE caret for the whole h1 (the old version rendered a
   permanent caret per line, so two bars blinked on screen forever). Now: the
   caret blinks at the start, types line by line — solid while typing, organic
   per-char jitter, a small breath at word gaps, a carriage-return pause between
   lines — keeps blinking ~2.2s after the last char, then gracefully fades away.
   Every line always renders its caret (transparent while inactive) so line
   boxes are reserved from the first paint — nothing below ever jumps.
   Reduced-motion users get the full headline instantly, caret-free. */
function TypewriterHeadline({ lines }: { lines: typeof HEADLINE_LINES }) {
  const flat = React.useMemo(
    () =>
      lines.flatMap((line, li) =>
        [...line.text].map((ch, ci) => ({
          ch,
          line: li,
          accent: line.accentFrom !== undefined && ci >= line.accentFrom,
        })),
      ),
    [lines],
  );
  const total = flat.length;

  const [typed, setTyped] = React.useState(0);
  const [phase, setPhase] = React.useState<"waiting" | "typing" | "done">("waiting");
  const [caretGone, setCaretGone] = React.useState(false);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(total);
      setPhase("done");
      setCaretGone(true);
      return;
    }
    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const typeChar = (i: number) => {
      if (cancelled) return;
      setTyped(i);
      if (i >= total) {
        setPhase("done");
        // Blink a moment at the end, then let the caret rest (fade out).
        later(() => {
          if (!cancelled) setCaretGone(true);
        }, 2200);
        return;
      }
      setPhase("typing");
      const ch = flat[i].ch;
      const newlineNext = i + 1 < total && flat[i + 1].line !== flat[i].line;
      const delay =
        50 +
        Math.random() * 40 + // organic typewriter rhythm
        (ch === " " ? 80 : 0) + // small breath at word gaps
        (newlineNext ? 450 : 0); // carriage-return pause between lines
      later(() => typeChar(i + 1), delay);
    };
    later(() => typeChar(0), 700); // let the hero settle in first
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [flat, total]);

  /* The caret lives at the next untyped char (after completion it rests on the
     final char). Its color follows the char it types — the maroon tail too. */
  const caret = flat[Math.min(typed, total - 1)];
  const activeLine = caret.line;

  return (
    <>
      {lines.map((line, li) => {
        const lineStart = lines.slice(0, li).reduce((n, l) => n + l.text.length, 0);
        const typedInLine = Math.max(0, Math.min(typed - lineStart, line.text.length));
        const accentFrom = line.accentFrom ?? line.text.length;
        return (
          <span key={li} className="block">
            <span>{line.text.slice(0, Math.min(typedInLine, accentFrom))}</span>
            {accentFrom < line.text.length ? (
              <span className="text-maroon">
                {line.text.slice(accentFrom, typedInLine)}
              </span>
            ) : null}
            <motion.span
              aria-hidden="true"
              animate={
                caretGone || li !== activeLine
                  ? { opacity: 0 }
                  : phase === "typing"
                    ? { opacity: 1 }
                    : { opacity: [1, 1, 0, 0] }
              }
              transition={
                caretGone
                  ? { duration: 0.7, ease: "easeOut" }
                  : phase === "typing" || li !== activeLine
                    ? { duration: 0.12 }
                    : { duration: 1.1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }
              }
              className={
                "ml-[0.08em] inline-block h-[0.82em] w-[0.06em] translate-y-[0.06em] " +
                (caret.accent ? "bg-maroon" : "bg-foreground")
              }
            />
          </span>
        );
      })}
    </>
  );
}

export function Hero() {
  const sectionRef = React.useRef<HTMLElement>(null);

  const onMouseMove = React.useCallback((e: React.MouseEvent) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="noise relative flex min-h-svh flex-col overflow-hidden"
      aria-label="Introduction"
    >
      <div className="bg-grid-fade absolute inset-0" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(540px circle at var(--mx, 50%) var(--my, 30%), color-mix(in oklab, var(--foreground) 4.5%, transparent), transparent 72%)",
        }}
      />

      <div className="relative z-[2] mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-14 pt-28 md:px-8 md:pt-32">
        {/* Headline block + portrait plate */}
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            {/* Identity eyebrow — who, what, and that the door is open.
               Anchors the poetic alias below with the professional facts. */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
              className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-3"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                Open for select work
              </span>
              <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {profile.legalName} — {profile.role}
              </span>
            </motion.div>

            {/* Hero headline — typewriter reveal, the main element */}
            <h1
              className="font-display text-[clamp(2.6rem,6vw,4.75rem)] font-bold leading-[1.08] tracking-[-0.03em]"
              aria-label="A Wanderer — Or a Pied Crested Cuckoo"
            >
              <TypewriterHeadline lines={HEADLINE_LINES} />
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.15, ease: EASE }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <motion.div whileTap={{ scale: 0.97 }}>
                <Link
                  href="/#ventures"
                  className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-opacity duration-300 hover:opacity-85"
                >
                  Explore the work
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
              <motion.div whileTap={{ scale: 0.97 }}>
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  Get in touch
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Portrait plate — magazine-style figure with the spec card
              overlapping its foot (editorial layering, saves vertical space) */}
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
            className="relative lg:col-span-5"
            aria-label="Portrait of Mishu — The Wanderer, Chittagong"
          >
            <div className="relative">
              {/* Offset hatch plate — the figure reads as a mounted print */}
              <div
                aria-hidden="true"
                className="hatch absolute -right-3 -top-3 hidden h-full w-full border border-border lg:block"
              />
              <div className="relative border border-border bg-background">
                <Corners />
                {/* Plate header — figure label lives ABOVE the photo so the
                    overlapping spec card never covers any text */}
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  <span>Fig. 01 — The Wanderer</span>
                  <span className="hidden sm:inline">Chittagong, BD</span>
                </div>
                <div className="overflow-hidden">
                  <Image
                    src="/mishu-avatar.jpg"
                    alt="Mishu — portrait"
                    width={512}
                    height={512}
                    priority
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="pointer-events-none h-[340px] w-full select-none object-cover grayscale transition-[filter] duration-700 hover:grayscale-0 sm:h-[380px] md:h-[400px] lg:h-[430px] [-webkit-touch-callout:none]"
                  />
                </div>
              </div>
            </div>

            {/* Spec plate — technical data card, layered over the photo foot */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
              className="relative z-10 ml-5 -mt-14 sm:ml-8 sm:-mt-16 lg:ml-10 lg:-mt-20"
            >
              <div className="relative border border-border bg-background/80 backdrop-blur-sm">
                <Corners />
                <div className="flex items-center justify-between border-b border-border px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                    Spec — MS/2026
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground/60">
                    v9.0
                  </span>
                </div>
                <dl>
                  {heroPlate.map((row) => (
                    <div
                      key={row.label}
                      className="group flex items-baseline justify-between gap-6 border-b border-border px-5 py-3.5 transition-colors duration-300 last:border-b-0 hover:bg-muted/50"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {row.label}
                      </dt>
                      <dd className="text-right font-mono text-[11px] leading-relaxed text-foreground/85">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </motion.div>
          </motion.figure>
        </div>
      </div>

      {/* Bottom bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.05, ease: EASE }}
        className="relative z-[2] mx-auto w-full max-w-6xl px-5 pb-8 md:px-8"
      >
        <div className="flex items-center justify-between border-t border-border pt-5">
          <a
            href="#about"
            className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
          >
            Scroll
            <ArrowDown className="size-3.5 animate-bounce" />
          </a>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground sm:block">
            {profile.focus}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
