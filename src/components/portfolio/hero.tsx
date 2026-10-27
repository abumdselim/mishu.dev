"use client";

import * as React from "react";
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

      <div className="relative z-[2] mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-14 pt-32 md:px-8 md:pt-36">
        {/* Headline block + spec plate */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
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

          {/* Spec plate — technical data card */}
          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
            className="relative lg:col-span-4"
          >
            <div className="relative border border-border bg-background/70 backdrop-blur-sm">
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
          </motion.aside>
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
