"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { EASE } from "./reveal";

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  meta,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  meta?: string;
}) {
  return (
    <div className="mb-14 md:mb-20">
      {/* Ruler-tick rule with index + eyebrow */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <div className="h-px w-full bg-border" aria-hidden="true" />
        <div className="ticks w-full" aria-hidden="true" />
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
              {index}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {eyebrow}
            </span>
          </div>
          {meta ? (
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/70 sm:block">
              {meta}
            </span>
          ) : null}
        </div>
      </motion.div>

      <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-end">
        <motion.h2
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.85, delay: 0.06, ease: EASE }}
          className="font-display text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.02em] md:col-span-8 md:text-[3.4rem]"
        >
          {title}
        </motion.h2>
        {description ? (
          <motion.p
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
            className="max-w-sm border-l-2 border-foreground/20 pl-4 text-sm leading-relaxed text-muted-foreground md:col-span-4 md:justify-self-end"
          >
            {description}
          </motion.p>
        ) : null}
      </div>
    </div>
  );
}
