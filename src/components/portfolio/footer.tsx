"use client";

import Link from "next/link";
import { usePortfolio } from "@/components/live-content";

export function Footer() {
  const { heroIntro, navItems, profile } = usePortfolio();
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8">
        {/* Sitemap */}
        <div className="flex flex-col gap-10 pb-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-xl font-bold tracking-tight">
              {heroIntro.name}
            </p>
            <p className="mt-2 font-display text-base font-semibold leading-snug tracking-tight text-muted-foreground">
              {heroIntro.aliasLines[0]}
              <br />
              {heroIntro.aliasLines[1]}
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-2.5">
            {navItems.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground active:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Baseline */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-border pt-7 sm:flex-row">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/80">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <div className="flex items-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
              Next.js · Tailwind · Framer Motion
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
