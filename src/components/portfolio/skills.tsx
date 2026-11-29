"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePortfolio } from "@/components/live-content";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";
import { Corners } from "./corners";

export function Skills() {
  const { sections, skillGroups } = usePortfolio();
  const [activeTab, setActiveTab] = React.useState(0);
  const activeGroup = skillGroups[activeTab] || skillGroups[0];

  return (
    <section id="skills" className="scroll-mt-24" aria-label="Skills and capabilities">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index={sections.skills.index}
          eyebrow={sections.skills.eyebrow}
          meta={sections.skills.meta}
          title={
            <>
              {sections.skills.title1}
              <br />
              {sections.skills.title2}
              <span className="text-outline">{sections.skills.title2Outline}</span>
            </>
          }
          description="Tools I trust, wearing their official marks. Boring on purpose — the creativity goes into the product."
        />

        {/* Mobile category tab buttons */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {skillGroups.map((group, idx) => {
            const active = activeTab === idx;
            return (
              <button
                key={group.title}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`shrink-0 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] transition-all duration-300 ${
                  active
                    ? "border-foreground bg-foreground text-background shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {group.title}
              </button>
            );
          })}
        </div>

        {/* Mobile view — active tab card only */}
        <div className="block lg:hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative h-full"
            >
              <Corners />
              <div className="flex h-full flex-col border border-border">
                <div className="flex items-baseline justify-between border-b border-border px-5 py-4">
                  <h3 className="font-display text-lg font-semibold tracking-tight">
                    {activeGroup.title}
                  </h3>
                  <span className="[text-wrap:balance] font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {activeGroup.caption}
                  </span>
                </div>
                <div className="grid flex-1 grid-cols-2 gap-px bg-border sm:grid-cols-3">
                  {activeGroup.items.map((slug) => (
                    <div
                      key={slug}
                      className="group flex flex-col items-center justify-center gap-3 bg-background px-4 py-8 transition-colors duration-300 hover:bg-foreground hover:text-background"
                      title={techIconTitle(slug)}
                    >
                      <TechIcon
                        slug={slug}
                        size={26}
                        className="transition-transform duration-500 group-hover:scale-110"
                      />
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors group-hover:text-background/70">
                        {techIconTitle(slug)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop view — all cards in grid */}
        <div className="hidden gap-10 lg:grid lg:grid-cols-2">
          {skillGroups.map((group, gi) => (
            <Reveal key={group.title} delay={gi * 0.06}>
              <div className="relative h-full">
                <Corners />
                <div className="flex h-full flex-col border border-border">
                  <div className="flex items-baseline justify-between border-b border-border px-6 py-4">
                    <h3 className="font-display text-lg font-semibold tracking-tight">
                      {group.title}
                    </h3>
                    <span className="[text-wrap:balance] font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                      {group.caption}
                    </span>
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-px bg-border sm:grid-cols-3">
                    {group.items.map((slug) => (
                      <div
                        key={slug}
                        className="group flex flex-col items-center justify-center gap-3 bg-background px-4 py-8 transition-colors duration-300 hover:bg-foreground hover:text-background"
                        title={techIconTitle(slug)}
                      >
                        <TechIcon
                          slug={slug}
                          size={26}
                          className="transition-transform duration-500 group-hover:scale-110"
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors group-hover:text-background/70">
                          {techIconTitle(slug)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
