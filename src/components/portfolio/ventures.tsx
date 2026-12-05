"use client";

import * as React from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Venture } from "@/lib/portfolio-data";
import { usePortfolio } from "@/components/live-content";
import {
  INTACTIC_ICON_PATH,
  INTACTIC_ICON_VIEWBOX,
} from "@/components/icons/intactic-mark";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { Stamp } from "./corners";

/* ==================================================================
   VENTURES — Intactic spotlight
   The section is deliberately Intactic-only (owner's brief): one
   immersive navy "blueprint" panel for the primary venture, then a
   slim dossier row for Intactic Group. Names, copy, roles and links
   still flow from content/portfolio.json — this file only owns the
   presentation.
   ================================================================== */

const NAVY = "#0C162C"; // Intactic brand navy (official logo export)

/* Blueprint mark: the outline draws itself in like a technical draft,
   then the official shape fills solid and the draft line melts away.
   Exact brand geometry — reduced-motion users get the finished mark. */
function IntacticBlueprint({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <svg viewBox={INTACTIC_ICON_VIEWBOX} className={className} aria-hidden="true">
        <path d={INTACTIC_ICON_PATH} fill="#FFFFFF" fillRule="evenodd" />
      </svg>
    );
  }

  return (
    <svg viewBox={INTACTIC_ICON_VIEWBOX} className={className} aria-hidden="true">
      <motion.path
        d={INTACTIC_ICON_PATH}
        fillRule="evenodd"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth={14}
        strokeLinejoin="round"
        initial={{
          fill: "rgba(255,255,255,0)",
          pathLength: 0,
          stroke: "rgba(255,255,255,0.85)",
        }}
        whileInView={{
          fill: "rgba(255,255,255,1)",
          pathLength: 1,
          stroke: "rgba(255,255,255,0)",
        }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          pathLength: { duration: 1.5, ease: "easeInOut" },
          fill: { duration: 0.9, delay: 1.15, ease: "easeOut" },
          stroke: { duration: 0.7, delay: 1.35, ease: "easeOut" },
        }}
      />
    </svg>
  );
}

/* The mark stage: pointer-reactive 3D tilt (mouse/pen only) with soft
   springs, a glow pooled behind the mark and a drafting caption. */
function MarkStage() {
  const reduce = useReducedMotion();
  const rawRX = useMotionValue(0);
  const rawRY = useMotionValue(0);
  const rotateX = useSpring(rawRX, { stiffness: 130, damping: 16, mass: 0.6 });
  const rotateY = useSpring(rawRY, { stiffness: 130, damping: 16, mass: 0.6 });

  const onTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawRY.set(nx * 13);
    rawRX.set(-ny * 13);
  };
  const onTiltEnd = () => {
    rawRX.set(0);
    rawRY.set(0);
  };

  return (
    <div className="flex flex-col items-start gap-7 md:col-span-5">
      <div className="relative w-full max-w-[330px] [perspective:900px]">
        {/* Glow pooled behind the mark */}
        <div
          aria-hidden="true"
          className="absolute -inset-10 opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.14), transparent 65%)",
          }}
        />
        <motion.div
          onPointerMove={onTilt}
          onPointerLeave={onTiltEnd}
          style={{ rotateX, rotateY, transformPerspective: 900 }}
          className="relative will-change-transform"
        >
          <IntacticBlueprint className="relative w-full" />
        </motion.div>
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">
        SYS.01 — Workflow automation
      </p>
    </div>
  );
}

/* Status stamp, navy-surface variant of the site's Stamp */
function PanelStamp({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 border border-white/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-50" />
        <span className="relative inline-flex size-1.5 rounded-full bg-white" />
      </span>
      {children}
    </span>
  );
}

/* Primary CTA — white block on navy, squared to the site's corners */
function PanelCta({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 bg-white px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#0C162C] transition-transform duration-300 hover:-translate-y-0.5"
    >
      {label}
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}

function IntacticSpotlight({ venture }: { venture: Venture }) {
  const panelRef = React.useRef<HTMLDivElement>(null);

  /* Pointer-tracked spotlight: CSS vars updated imperatively — no re-renders */
  const onPanelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <Reveal>
      <div
        ref={panelRef}
        onPointerMove={onPanelMove}
        className="relative overflow-hidden border border-border text-white"
        style={{ backgroundColor: NAVY }}
      >
        {/* Pointer spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(620px circle at var(--mx, 72%) var(--my, 18%), rgba(255,255,255,0.08), transparent 70%)",
          }}
        />
        {/* Blueprint grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        {/* Registration marks (white variant of Corners) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
          {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map(
            (p) => (
              <span
                key={p}
                className={`absolute ${p} font-mono text-[13px] leading-none text-white/35 select-none`}
              >
                +
              </span>
            )
          )}
        </div>

        <div className="relative grid gap-10 p-7 pb-10 md:grid-cols-12 md:gap-8 md:p-12 md:pb-14">
          <MarkStage />

          {/* Copy column */}
          <div className="flex flex-col justify-center gap-5 md:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">
              {venture.role} — Primary venture
            </p>

            <img
              src="/ventures/intactic-wordmark.svg"
              alt="Intactic"
              width={2000}
              height={404}
              loading="lazy"
              decoding="async"
              className="h-8 w-auto md:h-11"
            />

            <p className="max-w-xl text-lg font-medium leading-snug text-white/90 md:text-xl">
              {venture.tagline}
            </p>
            <p className="max-w-xl text-[15px] leading-relaxed text-white/60">
              {venture.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {venture.status ? (
                <PanelStamp>{venture.status}</PanelStamp>
              ) : null}
              {venture.href ? (
                <PanelCta
                  href={venture.href}
                  label={`Visit ${venture.href.replace(/^https?:\/\//, "")}`}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* Intactic Group — slim dossier row, same ledger language as the rest
   of the site (mono meta, hairline rules, invert-on-hover actions). */
function GroupRow({ venture }: { venture: Venture }) {
  return (
    <Reveal delay={0.08}>
      <article className="group grid gap-8 border-t border-border pt-10 md:grid-cols-12">
        <div className="flex items-start gap-5 md:col-span-5">
          <div className="grid size-16 shrink-0 place-items-center border border-border bg-muted/30 transition-colors duration-500 group-hover:border-foreground">
            <IntacticGroupTile />
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-tight">
              {venture.href ? (
                <a
                  href={venture.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link inline-flex items-center gap-1.5 transition-opacity duration-300 hover:opacity-70"
                >
                  {venture.name}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-5 text-muted-foreground transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                  />
                </a>
              ) : (
                venture.name
              )}
            </h3>
            <p className="mt-1.5 text-[15px] font-medium leading-snug text-foreground/80">
              {venture.tagline}
            </p>
            {venture.status ? (
              <div className="mt-4">
                <Stamp active={venture.status === "Active"}>{venture.status}</Stamp>
              </div>
            ) : null}
          </div>
        </div>

        <div className="md:col-span-4">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {venture.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>{venture.role}</span>
          </div>
        </div>

        <div className="flex items-start md:col-span-3 md:justify-end">
          {venture.href ? (
            <a
              href={venture.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-foreground hover:text-background"
            >
              Visit site
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          ) : null}
        </div>
      </article>
    </Reveal>
  );
}

/* Group tile: the official mark at reduced presence — outline-only box */
function IntacticGroupTile() {
  return (
    <svg viewBox={INTACTIC_ICON_VIEWBOX} className="size-8" aria-hidden="true">
      <path
        d={INTACTIC_ICON_PATH}
        fill="currentColor"
        fillRule="evenodd"
        className="text-foreground/25 transition-colors duration-500 group-hover:text-foreground/50"
      />
    </svg>
  );
}

export function Ventures() {
  const { sections, ventures } = usePortfolio();
  const heading = sections.ventures;
  const intactic = ventures.find((v) => v.slug === "intactic");
  const group = ventures.find((v) => v.slug === "intactic-group");

  return (
    <section id="ventures" className="scroll-mt-24" aria-label="Ventures">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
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

        {/* Content is JSON-driven; the presentation is Intactic-only by brief */}
        {intactic ? <IntacticSpotlight venture={intactic} /> : null}
        {group ? <GroupRow venture={group} /> : null}
      </div>
    </section>
  );
}
