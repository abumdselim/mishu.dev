"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Plus, ArrowDown } from "lucide-react";
import { heroIntro, profile, services } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";
import { Reveal, EASE } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";
import { Corners } from "./corners";

/* ---------------------------- About section ------------------------ */

const marginNotes = [
  { k: "Currently", v: profile.currently },
  { k: "Based in", v: `${profile.location} — ${profile.timezone}` },
  { k: "Trajectory", v: "AI-native systems · What comes after software" },
];

export function About() {
  return (
    <section id="about" className="relative scroll-mt-24" aria-label="About me">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="01"
          eyebrow="About"
          meta="Field notes"
          title={
            <>
              Engineer by craft,
              <br />
              founder by <span className="text-outline">instinct.</span>
            </>
          }
          description={`${heroIntro.intro.before}${heroIntro.intro.legal}${heroIntro.intro.middle}${heroIntro.intro.nick}${heroIntro.intro.after} The short version of who I am, what I value, and why the two halves of my career sharpen each other.`}
        />

        {/* Editorial spread — drop-cap bio + sticky margin notes */}
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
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

          {/* Margin notes — annotation column */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              <div className="relative border border-border bg-background p-6">
                <Corners />
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                  Marginalia
                </p>
                <dl className="mt-5 flex flex-col">
                  {marginNotes.map((note) => (
                    <div key={note.k} className="border-t border-border py-4 first:border-t-0 first:pt-0">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80">
                        {note.k}
                      </dt>
                      <dd className="mt-1.5 font-display text-[15px] font-medium leading-snug">
                        {note.v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 border-t border-border pt-4 text-[13px] leading-relaxed text-muted-foreground">
                  Prefer the long version? The essays below carry the full
                  opinions — margins don’t.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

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

/* --------------------------- Service accordion --------------------- */

function ServiceRow({ service }: { service: (typeof services)[number] }) {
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
