"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";

/* Custom contrast-dial icon — half inked circle, unique to this system.
   Glyph fills the 24-unit viewBox (r=10.5) like simple-icons marks, so at 24px
   it reads exactly the same size as the GitHub/LinkedIn/Instagram glyphs. */
function ContrastIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      aria-hidden="true"
      className={"shrink-0 " + (className ?? "")}
    >
      <circle
        cx="12"
        cy="12"
        r="10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 1.5 A10.5 10.5 0 0 1 12 22.5 Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function ThemeToggle({
  className,
  bare = false,
}: {
  className?: string;
  bare?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  return (
    <motion.button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      whileTap={{ scale: 0.88 }}
      transition={{ type: "spring", stiffness: 600, damping: 32 }}
      aria-label="Toggle color theme"
      className={
        (bare
          ? "group inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background md:size-12 "
          : "group inline-flex size-11 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors duration-300 hover:bg-foreground hover:text-background dark:border-white/60 ") +
        (className ?? "")
      }
    >
      {/* The dial flips half a turn as the theme flips — a physical gesture
          that mirrors what just happened on the page */}
      <motion.span
        className="grid place-items-center"
        initial={false}
        animate={{ rotate: dark ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        <ContrastIcon className="size-6" />
      </motion.span>
    </motion.button>
  );
}
