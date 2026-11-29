"use client";

import { usePortfolio } from "@/components/live-content";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";

export function Marquee() {
  const { marqueeItems } = usePortfolio();
  const row = (ariaHidden: boolean) => (
    <div aria-hidden={ariaHidden} className="flex w-max shrink-0 items-center">
      {marqueeItems.map((slug, i) => (
        <span key={`${slug}-${i}`} className="flex items-center">
          <span className="flex items-center gap-2.5 px-7 text-muted-foreground transition-colors hover:text-foreground">
            <TechIcon slug={slug} size={15} />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
              {techIconTitle(slug)}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="size-1 rounded-full bg-foreground/30"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="marquee relative overflow-hidden border-y border-border bg-background py-4"
      aria-label="Core technologies"
    >
      <div className="animate-marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent"
      />
    </div>
  );
}
