"use client";

import * as React from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { BrandMark, markForSlug } from "@/components/icons/brand-marks";
import { TechIcon } from "@/components/icons/tech-icon";

const patternClass: Record<string, string> = {
  stripes: "pattern-stripes",
  dots: "pattern-dots",
  rings: "pattern-rings",
  checker: "pattern-checker",
  grid: "pattern-grid",
  bars: "pattern-bars",
  hatch: "pattern-hatch",
};

export function Work() {
  const [active, setActive] = React.useState<number | null>(null);
  const sectionRef = React.useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 180, damping: 22, mass: 0.6 });
  const py = useSpring(my, { stiffness: 180, damping: 22, mass: 0.6 });

  const onMove = React.useCallback((e: React.MouseEvent) => {
    mx.set(e.clientX);
    my.set(e.clientY);
  }, [mx, my]);

  return (
    <section
      id="work"
      className="scroll-mt-24 border-y border-border bg-muted/40"
      aria-label="Selected work"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="04"
          eyebrow="Selected Work"
          meta="Open each file"
          title={
            <>
              The project
              <br />
              <span className="text-outline">index.</span>
            </>
          }
          description="Six builds with their own case files. Hover to preview — click to open the full dossier."
        />

        <div ref={sectionRef} onMouseMove={onMove} className="relative">
          {/* Index header */}
          <Reveal>
            <div className="hidden grid-cols-12 gap-4 border-b border-foreground/25 pb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/80 lg:grid">
              <span className="col-span-1">No.</span>
              <span className="col-span-4">Project</span>
              <span className="col-span-4">Description</span>
              <span className="col-span-2">Stack</span>
              <span className="col-span-1 text-right">Year</span>
            </div>
          </Reveal>

          {/* Index rows */}
          <div>
            {projects.map((project, i) => (
              <Reveal key={project.slug} delay={i * 0.03}>
                <Link
                  href={project.href}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive((v) => (v === i ? null : v))}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive((v) => (v === i ? null : v))}
                  className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 border-b border-border py-6 transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background lg:grid-cols-12 lg:py-7"
                >
                  <span className="hidden font-mono text-sm text-muted-foreground transition-colors group-hover:text-background/70 lg:col-span-1 lg:block">
                    {project.index}
                  </span>

                  <span className="col-span-2 lg:col-span-4">
                    <span className="flex items-center gap-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-md border border-border transition-colors duration-300 group-hover:border-background/40 lg:size-11">
                        <BrandMark id={markForSlug(project.slug)} size={22} />
                      </span>
                      <span>
                        <span className="block font-display text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5 md:text-2xl">
                          {project.title}
                        </span>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-background/60">
                          {project.kind}
                        </span>
                      </span>
                    </span>
                  </span>

                  <span className="col-span-2 hidden max-w-md text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-background/70 lg:col-span-4 lg:block">
                    {project.tagline}
                  </span>

                  <span className="hidden items-center gap-2.5 text-muted-foreground transition-colors group-hover:text-background/80 lg:col-span-2 lg:flex">
                    {project.stack.slice(0, 4).map((slug) => (
                      <TechIcon key={slug} slug={slug} size={15} />
                    ))}
                  </span>

                  <span className="col-span-1 flex items-center justify-end gap-3 lg:col-span-1">
                    <span className="font-mono text-sm text-muted-foreground transition-colors group-hover:text-background/70">
                      {project.year}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-9 place-items-center rounded-full border border-border transition-all duration-500 group-hover:border-background/40 group-hover:bg-background group-hover:text-foreground"
                    >
                      <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Cursor-follow preview card (desktop) */}
          <AnimatePresence>
            {active !== null ? (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ left: px, top: py }}
                className="pointer-events-none fixed z-40 hidden lg:block"
                aria-hidden="true"
              >
                <div className="ml-8 -translate-y-1/2">
                  <div className="w-64 overflow-hidden border border-foreground/20 bg-background shadow-[0_24px_60px_-16px_rgba(0,0,0,0.25)]">
                    <div
                      className={
                        patternClass[projects[active].pattern] +
                        " relative h-32 border-b border-border"
                      }
                    >
                      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-foreground">
                        <BrandMark
                          id={markForSlug(projects[active].slug)}
                          size={40}
                        />
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="font-display text-sm font-semibold tracking-tight">
                        {projects[active].title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        Open →
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <Reveal delay={0.1}>
          <p className="mt-10 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground/70">
            More experiments live in the archives — ask me about them
          </p>
        </Reveal>
      </div>
    </section>
  );
}
