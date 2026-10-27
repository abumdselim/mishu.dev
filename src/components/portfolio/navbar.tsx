"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, Send, X } from "lucide-react";
import { navItems, profile } from "@/lib/portfolio-data";
import { ThemeToggle } from "@/components/theme-toggle";
import { EASE } from "./reveal";

/* One shared combined-capsule recipe: [avatar+name | theme | action] */
function IdentityBar({
  action,
  compact = false,
}: {
  action: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-border bg-background shadow-sm dark:border-white/60">
      <Link
        href="/#top"
        aria-label={`${profile.name} — back to top`}
        className={
          "flex items-center rounded-l-full py-1 pl-1 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-foreground/5 " +
          (compact ? "pr-2.5" : "pr-3.5")
        }
      >
        <Image
          src="/mishu-avatar.jpg"
          alt="Mishu — portrait"
          width={72}
          height={72}
          priority
          className="size-10 shrink-0 rounded-full object-cover ring-1 ring-border dark:ring-white/60"
        />
        <motion.span
          initial={false}
          animate={{
            width: compact ? 0 : "auto",
            opacity: compact ? 0 : 1,
            marginLeft: compact ? 0 : 10,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
          className="flex items-baseline overflow-hidden whitespace-nowrap"
        >
          <span className="pr-0.5 font-display text-[15px] font-semibold tracking-tight">
            {profile.name}
          </span>
        </motion.span>
      </Link>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border dark:bg-white/60" />
      <ThemeToggle bare className="mx-0.5" />
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border dark:bg-white/60" />
      {/* Contact segment — icon-only on mobile, dark chip with label on desktop */}
      <Link
        href="/#contact"
        aria-label="Contact"
        className="mx-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-all duration-300 hover:bg-foreground hover:text-background md:h-9 md:w-auto md:gap-1.5 md:bg-foreground md:px-3.5 md:text-background md:hover:opacity-85"
      >
        <Send className="size-[18px] md:size-4" strokeWidth={1.8} />
        <span className="hidden text-xs font-medium md:inline">Contact</span>
      </Link>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border dark:bg-white/60" />
      {action}
    </div>
  );
}

/* Circular inner-segment button (hover inverts) */
const SEGMENT_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background";

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const [compact, setCompact] = React.useState(false);

  React.useEffect(() => {
    // Name collapses only on mobile (< md); desktop always shows the name
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(mq.matches && window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    mq.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      mq.removeEventListener("change", update);
    };
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Floating pill — no header bar, the capsule alone hovers over the page */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="pointer-events-auto"
        >
          <IdentityBar
            compact={compact}
            action={
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={open}
                className={SEGMENT_BUTTON + " mr-1"}
              >
                <Menu className="size-[18px]" />
              </button>
            }
          />
        </motion.div>
      </header>

      {/* --------------------- Fullscreen menu (all devices) -------------------- */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-0 z-[70] flex flex-col bg-background"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            {/* Overlay header — same combined pill, X replaces the menu icon */}
            <div className="flex h-16 items-center justify-center px-5 md:px-8">
              <IdentityBar
                action={
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className={SEGMENT_BUTTON + " mr-1"}
                  >
                    <X className="size-[18px]" />
                  </button>
                }
              />
            </div>

            <nav
              aria-label="Site"
              className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-8 md:max-w-2xl"
            >
              {navItems.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08 + i * 0.06, ease: EASE }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-4 border-b border-border py-4 md:py-5"
                  >
                    <span className="font-mono text-xs text-muted-foreground">
                      0{i + 1}
                    </span>
                    <span className="font-display text-3xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2 md:text-5xl">
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
              className="mx-auto flex w-full max-w-xl flex-col gap-5 px-8 pb-10 md:max-w-2xl"
            >
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity duration-300 hover:opacity-85"
              >
                Let’s Talk
                <ArrowUpRight className="size-4" />
              </Link>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {profile.location} — {profile.timezone}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
