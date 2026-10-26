"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { heroIntro, navItems, profile } from "@/lib/portfolio-data";

function LocalClock() {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: profile.timezoneName,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="animate-tick size-1.5 rounded-full bg-foreground" aria-hidden="true" />
      Chittagong — {time ?? "--:--:--"} {profile.timezone}
    </span>
  );
}

export function Footer() {
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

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
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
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
          <LocalClock />
          <div className="flex items-center gap-5">
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60 lg:block">
              Next.js · Tailwind · Framer Motion
            </p>
            <button
              type="button"
              onClick={toTop}
              aria-label="Back to top"
              className="group inline-flex size-10 items-center justify-center rounded-full border border-border transition-colors duration-300 hover:bg-foreground hover:text-background"
            >
              <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
