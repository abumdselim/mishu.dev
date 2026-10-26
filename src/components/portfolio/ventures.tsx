"use client";

import { ventures } from "@/lib/portfolio-data";
import { BrandMark, markForSlug } from "@/components/icons/brand-marks";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { Corners, Stamp } from "./corners";

export function Ventures() {
  return (
    <section id="ventures" className="scroll-mt-24" aria-label="Ventures">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="03"
          eyebrow="Ventures"
          meta="Founder of record"
          title={
            <>
              Three companies,
              <br />
              one <span className="text-outline">appetite.</span>
            </>
          }
          description="Building companies is where engineering judgment meets commercial instinct — the track record so far."
        />

        {/* Logo wall */}
        <Reveal>
          <div className="relative mb-16">
            <Corners />
            <div className="grid grid-cols-1 divide-y divide-border border border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {ventures.map((v) => (
                <div
                  key={v.slug}
                  className="group flex items-center justify-center gap-4 px-6 py-9 transition-colors duration-300 hover:bg-muted/40 sm:flex-col sm:gap-5"
                >
                  <BrandMark
                    id={markForSlug(v.slug)}
                    size={44}
                    className="transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="sm:text-center">
                    <p className="font-display text-lg font-semibold tracking-tight">
                      {v.name}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                      Est. {v.year} — {v.hq}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Dossier rows */}
        <div className="flex flex-col gap-10">
          {ventures.map((venture, i) => (
            <Reveal key={venture.slug} delay={i * 0.06}>
              <article className="group grid gap-8 border-t border-border pt-10 md:grid-cols-12">
                {/* Mark + name */}
                <div className="flex items-start gap-5 md:col-span-4">
                  <div className="grid size-16 shrink-0 place-items-center rounded-lg border border-border bg-muted/30 transition-colors duration-500 group-hover:border-foreground">
                    <BrandMark id={markForSlug(venture.slug)} size={30} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight">
                      {venture.name}
                    </h3>
                    <p className="mt-1.5 text-[15px] font-medium leading-snug text-foreground/80">
                      {venture.tagline}
                    </p>
                    <div className="mt-4">
                      <Stamp active={venture.status === "Active"}>
                        {venture.status}
                      </Stamp>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="md:col-span-5">
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {venture.description}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    <span>{venture.role}</span>
                    <span aria-hidden="true" className="h-3 w-px bg-border" />
                    <span>Est. {venture.year}</span>
                    <span aria-hidden="true" className="h-3 w-px bg-border" />
                    <span>{venture.hq}</span>
                  </div>
                </div>

                {/* Metrics — vertical ledger */}
                <div className="md:col-span-3">
                  <dl className="divide-y divide-border border-y border-border">
                    {venture.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="flex items-baseline justify-between gap-4 py-3"
                      >
                        <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                          {m.label}
                        </dt>
                        <dd className="font-display text-xl font-semibold tracking-tight">
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
