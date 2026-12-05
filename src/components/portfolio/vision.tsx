"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal, EASE } from "./reveal";

/* ==================================================================
   VISION — one statement, one banner, one action. Corporate-polished:
   the founder's focus line set huge (the AI-native phrase picked out in
   flame), the vision banner framed like a mounted print, and a single
   caption row. Details live on the venture card above and the inner
   pages — not here.
   ================================================================== */

function Statement({ focus }: { focus: string }) {
  /* "Building AI-native systems — what comes after software": the lead
     half renders solid white (AI-native in flame), the tail half outline. */
  const [lead, tail] = focus.split("—");
  const leadParts = lead.trim().split("AI-native");
  return (
    <p className="font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.03em]">
      {leadParts[0]}
      {leadParts.length > 1 ? (
        <span className="text-flame">AI-native</span>
      ) : null}
      {leadParts[1] ?? ""}—<br />
      <span className="text-outline">{(tail ?? "").trim()}</span>
    </p>
  );
}

export function Vision() {
  const { profile, sections } = usePortfolio();
  /* Bot payloads predating the vision section have no "vision" key —
     fall back to the build-time default so the section always renders. */
  const heading = sections.vision ?? {
    index: "02",
    eyebrow: "Vision",
    meta: "Where this is going",
    title1: "Software that",
    title2: "",
    title2Outline: "disappears.",
    description:
      "AI-native systems do the work inside the work — that is what comes after software.",
  };
  const reduce = useReducedMotion() ?? false;

  return (
    <section id="vision" className="scroll-mt-24" aria-label="Vision">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index={heading.index}
          eyebrow={heading.eyebrow}
          meta={heading.meta}
          title={null}
          description={heading.description}
        />

        <Reveal delay={0.06}>
          <div className="max-w-4xl">
            <Statement focus={profile.focus} />
          </div>
        </Reveal>

        {/* The founder's own "future" brand asset, framed like a mounted print */}
        <Reveal delay={0.1}>
          <figure className="group mt-16 md:mt-20" aria-label="Vision banner">
            <div className="relative border border-border bg-background">
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                <span className="truncate">Vision — {profile.focus}</span>
                <span className="hidden shrink-0 sm:inline">EST. 2026</span>
              </div>
              <div className="overflow-hidden">
                <motion.img
                  src="/vision-banner.jpg"
                  alt="The future starts with AI — Intactic vision"
                  width={2400}
                  height={1350}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.055 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1.5, ease: EASE }}
                  className="pointer-events-none h-auto w-full select-none [-webkit-touch-callout:none]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3">
                <p className="text-[13px] font-medium text-foreground/80">
                  Intactic — AI-native workflow automation for operations teams.
                </p>
                <Link
                  href="/#working-now"
                  className="group/link inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  Working now
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
