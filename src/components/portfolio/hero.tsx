"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { EASE } from "./reveal";
import { Corners } from "./corners";

/* ==================================================================
   HERO — corporate grade
   A quiet, confident opening: value proposition first, the founder's
   corporate portrait second, facts as a slim ledger. The playful
   typewriter and the magazine spec-card are gone; motion is limited
   to staggered line reveals, a soft portrait parallax and the existing
   cursor spotlight. All copy is JSON-driven (content/portfolio.json).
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

export function Hero() {
  const { heroIntro, heroPlate, profile } = usePortfolio();
  const reduce = useReducedMotion() ?? false;

  /* Corporate headline — JSON-driven so Telegram edits still flow in */
  const lines = heroIntro.aliasLines;
  const subline = heroIntro.subline;

  /* Soft portrait parallax follows the cursor across the whole hero */
  const sectionRef = React.useRef<HTMLElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const springX = useSpring(px, { stiffness: 60, damping: 18, mass: 0.5 });
  const springY = useSpring(py, { stiffness: 60, damping: 18, mass: 0.5 });
  const portraitX = useTransform(springX, (v) => v * 8);
  const portraitY = useTransform(springY, (v) => v * 6);

  const onMouseMove = React.useCallback(
    (e: React.MouseEvent) => {
      const el = sectionRef.current;
      if (!el || reduce) return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      px.set(nx);
      py.set(ny);
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    },
    [reduce, px, py],
  );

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
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Value proposition */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
              className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-3"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                {heroIntro.cta.status}
              </span>
            </motion.div>

            <h1
              className="font-display text-[clamp(2.5rem,5.6vw,4.5rem)] font-bold leading-[1.06] tracking-[-0.03em]"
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
                className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted-foreground md:text-base"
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
                  className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-opacity duration-300 hover:opacity-85"
                >
                  {heroIntro.cta.primary}
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
              <motion.div whileTap={{ scale: 0.97 }}>
                <Link
                  href={heroIntro.cta.secondaryHref}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  {heroIntro.cta.secondary}
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Corporate portrait — clean plate, quiet facts below */}
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
            className="relative lg:col-span-5"
            aria-label="Mishu — Founder & CTO of Intactic"
          >
            <motion.div
              style={reduce ? undefined : { x: portraitX, y: portraitY }}
              className="will-change-transform"
            >
              <div className="relative border border-border bg-background">
                <Corners />
                {/* Plate caption — who, and the founding year */}
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  <span>Mishu — Founder &amp; CTO</span>
                  <span className="hidden sm:inline">EST. 2026</span>
                </div>
                <div className="overflow-hidden">
                  <Image
                    src="/mishu-hero-portrait.jpg"
                    alt="Mishu — Founder & CTO of Intactic"
                    width={800}
                    height={1026}
                    priority
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="pointer-events-none h-[340px] w-full select-none object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.025] sm:h-[380px] md:h-[420px] lg:h-[440px] [-webkit-touch-callout:none]"
                  />
                </div>
              </div>

              {/* Fact ledger — slim 2×2 strip instead of the old spec card */}
              <motion.dl
                initial={{ opacity: 0, y: 18 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.85, ease: EASE }}
                className="relative z-10 mt-4 grid grid-cols-2 border border-border bg-background"
              >
                {heroPlate.map((row, i) => (
                  <div
                    key={row.label}
                    className={
                      "group px-4 py-3 transition-colors duration-300 hover:bg-muted/50 " +
                      (i % 2 === 0 ? "border-r border-border " : "") +
                      (i < 2 ? "border-b border-border" : "")
                    }
                  >
                    <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-[12px] leading-snug text-foreground/85">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </motion.dl>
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
            {heroIntro.cta.scrollLabel}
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
