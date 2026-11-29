"use client";

import { usePortfolio } from "@/components/live-content";

/* Fixed desktop side rail — vertical wordmark + decorative hairline */
export function SideRail() {
  const { profile } = usePortfolio();
  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed left-6 top-0 z-40 hidden h-full flex-col items-center justify-between py-10 xl:flex"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground [writing-mode:vertical-rl]">
        {profile.name} — Folio
      </span>

      <span className="h-40 w-px bg-border" />

      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground [writing-mode:vertical-rl]">
        Est. 2015 — {profile.timezone}
      </span>
    </aside>
  );
}
