"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { EASE } from "./reveal";

/* Floating back-to-top disc — black in light mode, white in dark mode.
   Surfaces once scrolling back up becomes a pain (well past the hero),
   and smoothly auto-hides again once the reader is back near the top. */
export function BackToTop() {
  const [show, setShow] = React.useState(false);

  React.useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      // Hysteresis: appear past ~1.8 screens, disappear under ~1 screen
      setShow((prev) => (prev ? y > vh : y > vh * 1.8));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <AnimatePresence>
      {show ? (
        <motion.button
          key="back-to-top"
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 24, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.85 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 inline-flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-lg shadow-black/15 transition-transform duration-300 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 dark:shadow-black/50 md:bottom-10 md:right-10 md:size-[52px]"
        >
          <ArrowUp className="size-5" strokeWidth={2} />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
