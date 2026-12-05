"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";

/* ==================================================================
   COLLABORATE — three ways in, one card each.
   The services dossier compressed to the corporate minimum: index,
   title, one line, the marks on the tools, one action. Accent bars in
   flame / sun / volt give the row its color rhythm. Details happen in
   the conversation — the contact channel is right below.
   ================================================================== */

const ACCENT_BARS = ["bg-flame", "bg-sun", "bg-volt"];

export function Collaborate() {
  const { sections, services } = usePortfolio();
  /* Bot payloads predating the collaborate section have no "collaborate"
     key — fall back to the build-time default so the section always renders. */
  const heading = sections.collaborate ?? {
    index: "06",
    eyebrow: "Collaborate with me",
    meta: "Three ways in",
    title1: "Let’s build",
    title2: "",
    title2Outline: "together.",
    description: "Pick a lane — every engagement runs founder-to-founder.",
  };

  return (
    <section id="collaborate" className="scroll-mt-24" aria-label="Collaborate with me">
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

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.index} delay={i * 0.06}>
              <article className="group flex h-full flex-col border border-border transition-colors duration-300 hover:border-white">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-full ${ACCENT_BARS[i % ACCENT_BARS.length]}`}
                />
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">
                      {service.index}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-foreground/85">
                    {service.oneLiner}
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    {service.stack.map((slug) => (
                      <span key={slug} title={techIconTitle(slug)}>
                        <TechIcon slug={slug} size={16} />
                      </span>
                    ))}
                  </div>
                  <Link
                    href="/#contact"
                    className="mt-7 inline-flex w-fit items-center gap-2 border-b border-flame pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-flame transition-colors duration-300 hover:border-white hover:text-white"
                  >
                    Start a conversation
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
