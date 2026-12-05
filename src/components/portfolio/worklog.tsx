"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { IntacticIconMark } from "@/components/icons/intactic-mark";
import type { ExperienceItem } from "@/lib/portfolio-data";

/* ==================================================================
   WORK LOG — the work tree.
   Intactic is the trunk (flame node, NOW pulse); everything that grew
   into it hangs off the rail as branches. Each node shows the project,
   the position held, and a two-to-three line description in the regular
   font. Corporate, flat, colorful — no gradients, no shadows.
   ================================================================== */

/* Rail geometry: the vertical line is the container's border-left.
   Branch nodes (14px) center on it at -left-[39px] (mobile 32px rail
   gap) / -left-[63px] (md 56px gap); the trunk node is 20px. Elbows are
   hairline stubs that join each branch card back to the rail. */
const BRANCH_NODE =
  "absolute top-2.5 -left-[39px] size-3.5 border border-white md:-left-[63px]";
const BRANCH_ELBOW =
  "absolute top-[19px] -left-8 h-px w-8 bg-white/30 md:-left-14 md:w-14";
const BRANCH_ACCENTS = ["bg-volt", "bg-sun", "bg-white", "bg-flame"];

function BranchCard({ item, index }: { item: ExperienceItem; index: number }) {
  return (
    <Reveal delay={index * 0.05}>
      <div className="relative">
        <span aria-hidden="true" className={BRANCH_ELBOW} />
        <span
          aria-hidden="true"
          className={`${BRANCH_NODE} ${BRANCH_ACCENTS[index % BRANCH_ACCENTS.length]}`}
        />
        <article className="group border border-border bg-background transition-colors duration-300 hover:border-white">
          <div className="grid gap-4 p-6 md:grid-cols-12 md:gap-8 md:p-7">
            <div className="md:col-span-5">
              <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">
                {item.company}
              </h3>
              <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {item.role}
                {item.years ? <span className="text-flame"> · {item.years}</span> : null}
              </p>
            </div>
            <p className="text-[15px] leading-relaxed text-foreground/85 md:col-span-7">
              {item.summary}
            </p>
          </div>
        </article>
      </div>
    </Reveal>
  );
}

export function Worklog() {
  const { sections, experience, ventures } = usePortfolio();
  const heading = sections.worklog ?? sections.experience;
  const trunkExp = experience.find((e) => e.company === "Intactic");
  const trunkVenture = ventures.find((v) => v.slug === "intactic");
  const branches = experience.filter((e) => e.company !== "Intactic");

  return (
    <section id="worklog" className="scroll-mt-24" aria-label="Work log">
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

        <div className="relative mt-6 ml-2 border-l border-white/30 pl-8 md:ml-6 md:pl-14">
          {/* TRUNK — Intactic, the project the hours go into */}
          <Reveal>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-3 -left-[42px] size-5 bg-flame md:-left-[66px]"
              />
              <article className="border border-flame/70 bg-[#0B0B0B]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-6 py-3 md:px-8">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white">
                    <span className="relative flex size-1.5" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame opacity-60" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-flame" />
                    </span>
                    Trunk — current
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80">
                    {trunkExp?.years || "EST. 2026"}
                  </span>
                </div>
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-4">
                    <IntacticIconMark size={34} className="shrink-0" />
                    <h3 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                      {trunkVenture?.name ?? "Intactic"}
                    </h3>
                  </div>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {trunkExp?.role ?? "Founder & CTO"}
                  </p>
                  <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/85">
                    {trunkExp?.summary}
                  </p>
                  {trunkVenture?.href ? (
                    <a
                      href={trunkVenture.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link mt-6 inline-flex items-center gap-2 bg-flame px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
                    >
                      Visit {trunkVenture.href.replace(/^https?:\/\//, "")}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                      />
                    </a>
                  ) : null}
                </div>
              </article>
            </div>
          </Reveal>

          {/* BRANCHES — the ventures and practice that grew into it */}
          <div className="mt-10 flex flex-col gap-8">
            {branches.map((item, i) => (
              <BranchCard key={item.company} item={item} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
