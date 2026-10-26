"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navItems, profile } from "@/lib/portfolio-data";
import { ThemeToggle } from "@/components/theme-toggle";
import { EASE } from "./reveal";

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] " +
          (scrolled
            ? "border-b border-border bg-background/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent")
        }
      >
        <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 max-sm:justify-center max-sm:gap-4 md:px-8">
          {/* Identity pill — avatar + name capsule at top, collapses to plain avatar on scroll */}
          <Link
            href="/#top"
            className={
              "group inline-flex h-10 items-center rounded-full border pl-1 transition-[border-color,background-color,box-shadow,padding-right] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] " +
              (scrolled
                ? "border-transparent bg-transparent pr-0 shadow-none"
                : "border-border bg-background/70 pr-4 shadow-sm hover:border-foreground/30")
            }
            aria-label="Back to top"
          >
            <Image
              src="/mishu-avatar.jpg"
              alt="Mishu — portrait"
              width={64}
              height={64}
              priority
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border dark:ring-foreground/40"
            />
            <motion.span
              initial={false}
              animate={{
                width: scrolled ? 0 : "auto",
                opacity: scrolled ? 0 : 1,
                marginLeft: scrolled ? 0 : 10,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
              className="flex items-baseline gap-2 overflow-hidden whitespace-nowrap"
            >
              <span className="font-display text-[15px] font-semibold tracking-tight">
                {profile.name}
              </span>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground lg:inline">
                / Engineering Ledger
              </span>
            </motion.span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navItems.slice(1, 6).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover:w-full"
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle className="inline-flex" />
            <Link
              href="/#contact"
              className="hidden items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-medium text-background transition-opacity duration-300 hover:opacity-85 md:inline-flex"
            >
              Let’s Talk
              <ArrowUpRight className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="inline-flex size-10 items-center justify-center rounded-full border border-border transition-colors duration-300 hover:bg-foreground hover:text-background lg:hidden"
            >
              <Menu className="size-[18px]" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ------------------------- Mobile overlay menu ------------------------ */}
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
            aria-label="Menu"
          >
            <div className="flex h-16 items-center justify-center gap-4 px-5">
              <Image
                src="/mishu-avatar.jpg"
                alt="Mishu — portrait"
                width={72}
                height={72}
                className="size-9 rounded-full object-cover ring-1 ring-border dark:ring-foreground/40"
              />
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  <X className="size-[18px]" />
                </button>
              </div>
            </div>

            <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-8">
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
                    className="group flex items-baseline gap-4 border-b border-border py-4"
                  >
                    <span className="font-mono text-xs text-muted-foreground">
                      0{i + 1}
                    </span>
                    <span className="font-display text-3xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2">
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
              className="flex flex-col gap-4 px-8 pb-10"
            >
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {profile.location} — {profile.timezone}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
