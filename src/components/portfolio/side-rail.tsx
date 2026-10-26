"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { profile } from "@/lib/portfolio-data";

/* Fixed desktop side rail — vertical wordmark + scroll progress hairline */
export function SideRail() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed left-6 top-0 z-40 hidden h-full flex-col items-center justify-between py-10 xl:flex"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground [writing-mode:vertical-rl]">
        {profile.name} — Folio
      </span>

      <div className="relative flex h-40 w-px justify-center bg-border">
        <motion.span
          style={{ scaleY }}
          className="absolute inset-0 w-px origin-top bg-foreground"
        />
      </div>

      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground [writing-mode:vertical-rl]">
        Est. 2015 — {profile.timezone}
      </span>
    </aside>
  );
}
