"use client";

import { ArrowUpRight } from "lucide-react";
import { projects, type ProjectPattern } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

const patternClass: Record<ProjectPattern, string> = {
  stripes: "pattern-stripes",
  dots: "pattern-dots",
  rings: "pattern-rings",
  checker: "pattern-checker",
  grid: "pattern-grid",
  bars: "pattern-bars",
  hatch: "pattern-hatch",
};

export function Projects() {
  return (
    <section
      id="work"
      className="scroll-mt-24 border-t border-border bg-muted/30"
      aria-label="Selected work"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="04"
          eyebrow="Selected Work"
          title={
            <>
              Things I’ve built
              <br />
              with <span className="text-outline">obsession.</span>
            </>
          }
          description="A rotating selection of products and open-source work — chosen for the problems they solve, not just the stack behind them."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project, i) => (
            <Reveal key={project.title} delay={(i % 2) * 0.08}>
              <a
                href={project.href}
                className="group block overflow-hidden rounded-2xl border border-border bg-background transition-all duration-500 hover:-translate-y-1.5 hover:border-foreground"
                aria-label={`${project.title} — ${project.tagline}`}
              >
                {/* Pattern header */}
                <div className="relative aspect-[16/10] overflow-hidden border-b border-border">
                  <div
                    aria-hidden="true"
                    className={
                      patternClass[project.pattern] +
                      " absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    }
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-mono text-7xl font-medium text-outline opacity-60 transition-opacity duration-500 group-hover:opacity-100 md:text-8xl"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 grid size-11 translate-y-2 place-items-center rounded-full bg-foreground text-background opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    <ArrowUpRight className="size-5" />
                  </span>
                </div>

                {/* Body */}
                <div className="p-6 md:p-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-xl font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-1.5">
                      {project.title}
                    </h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {project.tagline}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.stack.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border px-3 py-1 font-mono text-[11px] tracking-wide text-muted-foreground transition-colors duration-300 group-hover:border-foreground/40"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-14 flex justify-center">
          <a
            href="https://github.com/abumdselim"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            View all on GitHub
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
