"use client";

import { skillGroups } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";
import { Corners } from "./corners";

export function Skills() {
  return (
    <section id="skills" className="scroll-mt-24" aria-label="Skills and capabilities">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="05"
          eyebrow="Capabilities"
          meta="Official marks only"
          title={
            <>
              The stack,
              <br />
              <span className="text-outline">certified.</span>
            </>
          }
          description="Tools I trust, wearing their official marks. Boring on purpose — the creativity goes into the product."
        />

        <div className="grid gap-10 lg:grid-cols-2">
          {skillGroups.map((group, gi) => (
            <Reveal key={group.title} delay={gi * 0.06}>
              <div className="relative h-full">
                <Corners />
                <div className="flex h-full flex-col border border-border">
                  <div className="flex items-baseline justify-between border-b border-border px-6 py-4">
                    <h3 className="font-display text-lg font-semibold tracking-tight">
                      {group.title}
                    </h3>
                    <span className="[text-wrap:balance] font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                      {group.caption}
                    </span>
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-px bg-border sm:grid-cols-3">
                    {group.items.map((slug) => (
                      <div
                        key={slug}
                        className="group flex flex-col items-center justify-center gap-3 bg-background px-4 py-8 transition-colors duration-300 hover:bg-foreground hover:text-background"
                        title={techIconTitle(slug)}
                      >
                        <TechIcon
                          slug={slug}
                          size={26}
                          className="transition-transform duration-500 group-hover:scale-110"
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors group-hover:text-background/70">
                          {techIconTitle(slug)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
