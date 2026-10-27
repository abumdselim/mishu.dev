"use client";

import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import { ventures } from "@/lib/portfolio-data";
import { VentureMark } from "@/components/icons/brand-marks";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { Corners, Stamp } from "./corners";

type Venture = (typeof ventures)[number];

/* Outbound name link — plain text when a venture has no href */
function VentureName({
  venture,
  arrowClassName,
}: {
  venture: Venture;
  arrowClassName: string;
}) {
  if (!venture.href) {
    return <>{venture.name}</>;
  }
  return (
    <a
      href={venture.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link inline-flex items-center gap-1.5 transition-opacity duration-300 hover:opacity-70"
    >
      {venture.name}
      <ArrowUpRight
        aria-hidden="true"
        className={
          arrowClassName +
          " text-muted-foreground transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
        }
      />
    </a>
  );
}

/* Role / Est. / HQ meta row — only fields with content make the line */
function VentureMeta({ venture }: { venture: Venture }) {
  const items = [
    venture.role,
    venture.year ? `Est. ${venture.year}` : "",
    venture.hq,
  ].filter(Boolean);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      {items.map((item, idx) => (
        <Fragment key={item}>
          {idx > 0 ? (
            <span aria-hidden="true" className="h-3 w-px bg-border" />
          ) : null}
          <span>{item}</span>
        </Fragment>
      ))}
    </div>
  );
}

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
              Four companies,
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
            <div
              className={
                ventures.length > 1
                  ? "grid grid-cols-1 border border-border sm:grid-cols-2"
                  : "grid grid-cols-1 divide-y divide-border border border-border"
              }
            >
              {ventures.map((v) => (
                <div
                  key={v.slug}
                  className={
                    "group flex items-center justify-center gap-4 px-6 py-9 transition-colors duration-300 hover:bg-muted/40 active:bg-muted/40 sm:flex-col sm:gap-5 " +
                    (ventures.length > 1
                      ? "border-b border-border last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0"
                      : "")
                  }
                >
                  <VentureMark
                    slug={v.slug}
                    name={v.name}
                    size={44}
                    className="transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="sm:text-center">
                    <p className="font-display text-lg font-semibold tracking-tight">
                      <VentureName venture={v} arrowClassName="size-3.5" />
                    </p>
                    {v.year || v.hq ? (
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {[v.year ? `Est. ${v.year}` : "", v.hq]
                          .filter(Boolean)
                          .join(" — ")}
                      </p>
                    ) : null}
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
                    <VentureMark slug={venture.slug} name={venture.name} size={30} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight">
                      <VentureName venture={venture} arrowClassName="size-5" />
                    </h3>
                    <p className="mt-1.5 text-[15px] font-medium leading-snug text-foreground/80">
                      {venture.tagline}
                    </p>
                    {venture.status ? (
                      <div className="mt-4">
                        <Stamp active={venture.status === "Active"}>
                          {venture.status}
                        </Stamp>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Body */}
                <div className="md:col-span-5">
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {venture.description}
                  </p>
                  <VentureMeta venture={venture} />
                </div>

                {/* Metrics — vertical ledger (hidden when the venture has no metrics) */}
                {venture.metrics.length > 0 ? (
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
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
