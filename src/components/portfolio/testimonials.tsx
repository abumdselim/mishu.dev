"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { testimonials } from "@/lib/portfolio-data";
import { SectionHeading } from "./section-heading";
import { Reveal, EASE } from "./reveal";
import { Corners } from "./corners";

export function Testimonials() {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const total = testimonials.length;

  React.useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((v) => (v + 1) % total);
    }, 6500);
    return () => window.clearInterval(id);
  }, [paused, total]);

  const current = testimonials[index];

  return (
    <section
      id="testimonials"
      className="scroll-mt-24"
      aria-label="Testimonials"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          index="06"
          eyebrow="Kind Words"
          meta={`0${index + 1} / 0${total}`}
          title={
            <>
              On the record,
              <br />
              <span className="text-outline">verbatim.</span>
            </>
          }
          description="Investors, engineering leaders and mentees — the people who have seen the work from the inside."
        />

        <Reveal>
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative"
          >
            <Corners />
            <div className="relative border border-border bg-background px-6 py-12 md:px-14 md:py-16">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-6 top-6 font-display text-[7rem] leading-none text-foreground/10 md:left-10 md:text-[9rem]"
              >
                “
              </span>

              <div className="relative min-h-[220px] md:min-h-[190px]">
                <AnimatePresence mode="wait">
                  <motion.figure
                    key={index}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <blockquote className="relative mx-auto max-w-3xl text-center font-display text-xl font-medium leading-relaxed tracking-tight md:text-[1.7rem]">
                      {current.quote}
                    </blockquote>
                    <figcaption className="mt-9 text-center">
                      <span className="block text-sm font-semibold">
                        {current.name}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        {current.title}
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>

              {/* Controls */}
              <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
                <div className="flex items-center gap-2">
                  {testimonials.map((t, i) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show testimonial from ${t.name}`}
                      aria-current={i === index}
                      className="group/grid py-2"
                    >
                      <span
                        className={
                          "block h-1 transition-all duration-500 " +
                          (i === index
                            ? "w-10 bg-foreground"
                            : "w-4 bg-border group-hover/grid:bg-foreground/50")
                        }
                      />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setIndex((v) => (v - 1 + total) % total)
                    }
                    aria-label="Previous testimonial"
                    className="grid size-10 place-items-center rounded-full border border-border transition-colors duration-300 hover:bg-foreground hover:text-background"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndex((v) => (v + 1) % total)}
                    aria-label="Next testimonial"
                    className="grid size-10 place-items-center rounded-full border border-border transition-colors duration-300 hover:bg-foreground hover:text-background"
                  >
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
