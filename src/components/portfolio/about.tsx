"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Plus, ArrowDown } from "lucide-react";
import type { Service } from "@/lib/portfolio-data";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal, EASE } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";
import { ArrowUpRight } from "lucide-react";

/* ---------------------------- About section ------------------------ */

export function About() {
  const { heroIntro, profile, sections, services } = usePortfolio();
  return (
    <section id="about" className="relative scroll-mt-24" aria-label="About me">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index={sections.about.index}
          eyebrow={sections.about.eyebrow}
          meta={sections.about.meta}
          title={
            <>
              {sections.about.title1}
              <br />
              {sections.about.title2}
              <span className="text-outline">{sections.about.title2Outline}</span>
            </>
          }
          description={`${heroIntro.intro.before}${heroIntro.intro.legal}${heroIntro.intro.middle}${heroIntro.intro.nick}${heroIntro.intro.after} The short version of who I am, what I value, and why the two halves of my career sharpen each other.`}
        />

        {/* Editorial spread — drop-cap bio */}
        <div className="max-w-3xl">
          {profile.bio.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p
                className={
                  "text-[17px] leading-[1.85] text-foreground/90 md:text-lg " +
                  (i === 0 ? "" : "mt-7")
                }
              >
                {/* Drop cap via a real span — ::first-letter would swallow the
                    following apostrophe too ("I’" both enlarged → looked like
                    two broken slabs). Mobile drops it a touch smaller so it
                    spans ~2 lines against 17px text, not 3. */}
                {i === 0 ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="float-left mr-3 mt-[0.3em] font-display text-[3.4rem] font-semibold leading-[0.78] text-foreground md:mt-1 md:text-[4.6rem]"
                    >
                      {paragraph.charAt(0)}
                    </span>
                    {paragraph.slice(1)}
                  </>
                ) : (
                  paragraph
                )}
              </p>
            </Reveal>
          ))}

          <Reveal delay={0.16}>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a
                href={profile.resumeUrl}
                className="group inline-flex items-center gap-2 border-b border-foreground pb-1 text-sm font-medium transition-opacity hover:opacity-70"
              >
                Download Resume
                <ArrowDown
                  className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <Link
                href="/#writing"
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Or read the essays →
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Vision — editorial banner with the founder's own brand asset */}
        <VisionBanner />

        {/* Services — expanding dossier rows */}
        <div className="mt-24 md:mt-32">
          <Reveal>
            <div className="mb-2 flex items-baseline justify-between">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                What I do
              </p>
              <p className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/60 sm:block">
                Click a row to unfold
              </p>
            </div>
          </Reveal>
          <div>
            {services.map((service, i) => (
              <Reveal key={service.index} delay={i * 0.05}>
                <ServiceRow service={service} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------- Vision banner ------------------------- */

/* Editorial banner plate: the founder's own "future" brand asset framed
   like a mounted print — mono caption strip above, quiet caption row
   below. The image settles from a slight zoom on first view; reduced
   motion users get it static. */
function VisionBanner() {
  const { profile } = usePortfolio();
  const reduce = useReducedMotion() ?? false;

  return (
    <Reveal delay={0.1}>
      <figure className="group mt-20 md:mt-24" aria-label="Vision">
        <div className="relative border border-border bg-background">
          {/* Caption strip — the vision in the founder's own words */}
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
          {/* Caption row */}
          <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3">
            <p className="text-[13px] font-medium text-foreground/80">
              Intactic — AI-native workflow automation for operations teams.
            </p>
            <Link
              href="/#ventures"
              className="group/link inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
            >
              Inside the venture
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </figure>
    </Reveal>
  );
}

/* --------------------------- Service accordion --------------------- */

function ServiceRow({ service }: { service: Service }) {
  const [open, setOpen] = React.useState(false);
  const panelId = `service-panel-${service.index}`;

  return (
    <div className="group border-b border-border first:border-t">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-baseline gap-5 py-7 text-left md:grid-cols-12 md:gap-8 md:px-2"
      >
        <span className="font-mono text-sm text-muted-foreground transition-colors group-hover:text-foreground md:col-span-1">
          {service.index}
        </span>
        <span className="md:col-span-10">
          <span className="block font-display text-2xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5 md:text-[1.75rem]">
            {service.title}
          </span>
          <span className="mt-1 block text-sm text-muted-foreground">
            {service.oneLiner}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={
            "grid size-11 place-items-center justify-self-end rounded-full border transition-all duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background group-active:border-foreground group-active:bg-foreground group-active:text-background md:size-9 " +
            (open ? "rotate-45 border-foreground bg-foreground text-background" : "border-border")
          }
        >
          <Plus className="size-4" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="grid gap-8 pb-9 md:grid-cols-12 md:px-2">
              <div className="md:col-span-5 md:col-start-2">
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {service.detail}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {service.stack.map((slug) => (
                    <span
                      key={slug}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[11px] text-muted-foreground transition-colors duration-300 hover:border-foreground hover:text-foreground"
                    >
                      <TechIcon slug={slug} size={12} />
                      {techIconTitle(slug)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="md:col-span-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/80">
                  Deliverables
                </p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-foreground/85"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.6em] h-px w-4 shrink-0 bg-foreground/50"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
