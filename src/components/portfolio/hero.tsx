"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { heroIntro, heroPlate, profile } from "@/lib/portfolio-data";
import { EASE } from "./reveal";
import { Corners } from "./corners";

function Typewriter({
  text,
  startDelay,
  speed = 45,
  className,
  highlightFrom,
}: {
  text: string;
  startDelay: number;
  speed?: number;
  className?: string;
  /** Characters from this index on render in the signature maroon. */
  highlightFrom?: number;
}) {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    let i = 0;
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length && interval) window.clearInterval(interval);
      }, speed);
    }, startDelay);
    return () => {
      window.clearTimeout(timeout);
      if (interval) window.clearInterval(interval);
    };
  }, [text, startDelay, speed]);

  const maroonStart = highlightFrom ?? text.length;

  return (
    <span className={"block " + (className ?? "")} aria-hidden="true">
      <span>{text.slice(0, Math.min(count, maroonStart))}</span>
      {maroonStart < text.length ? (
        <span className="text-maroon">
          {text.slice(maroonStart, Math.max(count, maroonStart))}
        </span>
      ) : null}
      <motion.span
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
        className="ml-[0.08em] inline-block h-[0.82em] w-[0.06em] translate-y-[0.06em] bg-foreground"
      />
    </span>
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
              <Typewriter text={heroIntro.aliasLines[0]} startDelay={600} />
              <Typewriter
                text={heroIntro.aliasLines[1]}
                startDelay={600 + heroIntro.aliasLines[0].length * 45 + 250}
                // "Pied Crested Cuckoo" — everything after "Or a " sings in maroon
                highlightFrom={5}
              />
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.15, ease: EASE }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <motion.div whileTap={{ scale: 0.97 }}>
                <Link
                  href="/#work"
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
