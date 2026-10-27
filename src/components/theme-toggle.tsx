"use client";

import * as React from "react";
import { useTheme } from "next-themes";

/* Custom contrast-dial icon — half inked circle, unique to this system */
function ContrastIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="8.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 3.75 A8.25 8.25 0 0 1 12 20.25 Z"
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

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle color theme"
      className={
        (bare
          ? "group inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background md:size-12 "
          : "group inline-flex size-11 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors duration-300 hover:bg-foreground hover:text-background dark:border-white/60 ") +
        (className ?? "")
      }
    >
      <ContrastIcon className="transition-transform duration-500 group-hover:rotate-180" />
    </button>
  );
}
