"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal, EASE } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";

/* Role/company column width: the 12-col ledger minus the columns that
   at least one entry actually populates (entry toggle always takes 1). */
const ROLE_COL_SPAN: Record<number, string> = {
  0: "lg:col-span-11",
  1: "lg:col-span-10",
  2: "lg:col-span-9",
  3: "lg:col-span-8",
  4: "lg:col-span-7",
  5: "lg:col-span-6",
  6: "lg:col-span-5",
  7: "lg:col-span-4",
};

export function Experience() {
  const { experience, sections } = usePortfolio();
  const [openKey, setOpenKey] = React.useState<string | null>(
    experience[0]?.company ?? null
  );

  const hasPeriod = experience.some((e) => e.period !== "" || e.years !== "");
  const hasStack = experience.some((e) => e.stack.length > 0);
  const hasLocation = experience.some((e) => e.location !== "");
  const occupied =
    (hasPeriod ? 2 : 0) + (hasStack ? 4 : 0) + (hasLocation ? 1 : 0);
  const roleColSpan = ROLE_COL_SPAN[occupied] ?? "lg:col-span-4";

  return (
    <section
      id="experience"
      className="scroll-mt-24 border-y border-border bg-muted/40"
      aria-label="Work experience"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index={sections.experience.index}
          eyebrow={sections.experience.eyebrow}
          meta={sections.experience.meta}
          title={
            <>
              {sections.experience.title1}
              <br />
              {sections.experience.title2}
              <span className="text-outline">{sections.experience.title2Outline}</span>
            </>
          }
          description="Every stop, recorded like a proper ledger — click a row to read the entries."
        />

        {/* Column header (desktop) */}
        <Reveal>
          <div className="hidden grid-cols-12 gap-4 border-b border-foreground/25 pb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/80 lg:grid">
            {hasPeriod ? <span className="col-span-2">Period</span> : null}
            <span className={roleColSpan}>Role / Company</span>
            {hasStack ? <span className="col-span-4">Stack</span> : null}
            {hasLocation ? <span className="col-span-1">Base</span> : null}
            <span className="col-span-1 text-right">Entry</span>
          </div>
        </Reveal>

        <div>
          {experience.map((item, i) => {
            const key = item.company;
            const open = openKey === key;
            const showHighlights = item.highlights.length > 0;
            return (
              <Reveal key={key} delay={i * 0.04}>
                <div
                  className={
                    "group border-b border-border transition-colors duration-500 " +
                    (open ? "bg-background" : "hover:bg-background/70")
                  }
                >
                  {/* Ledger row */}
                  <button
                    type="button"
                    onClick={() => setOpenKey(open ? null : key)}
                    aria-expanded={open}
                    className="relative grid w-full cursor-pointer grid-cols-2 items-baseline gap-x-4 gap-y-2 py-6 text-left lg:grid-cols-12"
                  >
                    {hasPeriod ? (
                      <span className="font-mono text-[13px] text-muted-foreground transition-colors group-hover:text-foreground lg:col-span-2">
                        <span className="hidden lg:inline">{item.period}</span>
                        <span className="lg:hidden">{item.years}</span>
                      </span>
                    ) : null}
                    <span
                      className={
                        "order-first col-span-2 pr-14 lg:order-none lg:pr-0 " +
                        roleColSpan
                      }
                    >
                      <span className="block font-display text-xl font-semibold tracking-tight md:text-2xl">
                        {item.role}
                      </span>
                      <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                        @ {item.company}
                        {item.type ? ` · ${item.type}` : ""}
                      </span>
                    </span>
                    {hasStack ? (
                      <span className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 lg:col-span-4">
                        {item.stack.map((slug) => (
                          <span
                            key={slug}
                            title={techIconTitle(slug)}
                            className="text-muted-foreground transition-colors duration-300 hover:text-foreground"
                          >
                            <TechIcon slug={slug} size={14} />
                          </span>
                        ))}
                      </span>
                    ) : null}
                    {hasLocation ? (
                      <span className="text-right font-mono text-[11px] text-muted-foreground lg:col-span-1 lg:text-left">
                        {item.location}
                      </span>
                    ) : null}
                    {/* Mobile: pinned to the title line's right edge (absolute —
                        out of the grid, so it never lands on its own row below
                        the role). lg: back in the 12-col flow as the last column. */}
                    <span className="absolute right-0 top-4 flex justify-end lg:static lg:col-span-1">
                      <span
                        aria-hidden="true"
                        className={
                          "grid size-11 place-items-center rounded-full border transition-all duration-500 group-hover:border-foreground group-active:border-foreground group-active:bg-foreground group-active:text-background md:size-8 " +
                          (open
                            ? "rotate-45 border-foreground bg-foreground text-background"
                            : "border-border")
                        }
                      >
                        <Plus className="size-4 md:size-3.5" />
                      </span>
                    </span>
                  </button>

                  {/* Expandable entry */}
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        key="entry"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 border-t border-border/70 pb-8 pt-6 lg:grid-cols-12">
                          <p
                            className={
                              "text-[15px] leading-relaxed text-foreground/85 lg:col-span-7 " +
                              (hasPeriod ? "lg:col-start-3" : "lg:col-start-1")
                            }
                          >
                            {item.summary || "—"}
                          </p>
                          {showHighlights ? (
                            <ul className="flex flex-col gap-2.5 lg:col-span-5">
                              {item.highlights.map((h) => (
                                <li
                                  key={h}
                                  className="flex items-start gap-3 text-[14px] leading-relaxed text-muted-foreground"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[0.55em] h-px w-4 shrink-0 bg-foreground/50"
                                  />
                                  {h}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
