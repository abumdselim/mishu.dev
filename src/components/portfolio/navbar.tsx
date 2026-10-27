"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navItems, pillSocials, profile } from "@/lib/portfolio-data";
import { TechIcon } from "@/components/icons/tech-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { EASE } from "./reveal";

/* One shared combined-capsule recipe:
   [avatar+name | socials (desktop) | theme | Let's Talk | action]
   Avatar links home; the name tucks away on scroll (mobile only).
   The pill is die-hard fixed on every device. */
function IdentityBar({
  action,
  onNavigate,
  compactName = false,
}: {
  action: React.ReactNode;
  onNavigate?: () => void;
  compactName?: boolean;
}) {
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-border bg-background/80 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-6px_rgba(0,0,0,0.12),0_20px_48px_-12px_rgba(0,0,0,0.14)] backdrop-blur-xl backdrop-saturate-150 md:h-16 dark:border-white/60 dark:bg-background/70 dark:shadow-[0_1px_2px_rgba(0,0,0,0.6),0_12px_32px_-8px_rgba(0,0,0,0.55)]">
      {/* Identity — click goes home, nothing else; image cannot be saved/dragged */}
      <Link
        href="/"
        onClick={() => {
          onNavigate?.();
          // On home itself a plain "/" click never fires navigation — glide to top manually.
          if (window.location.pathname === "/") {
            const glide = () => window.scrollTo({ top: 0, behavior: "smooth" });
            // If the menu scroll-lock is pinning the page (overlay pill), glide
            // right after it releases; otherwise glide immediately.
            if (document.body.style.position === "fixed") {
              window.setTimeout(glide, 100);
            } else {
              glide();
            }
          }
        }}
        aria-label={`${profile.name} — home`}
        onContextMenu={(e) => e.preventDefault()}
        className="flex items-center py-1 pl-1 md:pl-1.5 pr-3.5 select-none [-webkit-touch-callout:none]"
      >
        <Image
          src="/mishu-avatar.jpg"
          alt="Mishu — portrait"
          width={112}
          height={112}
          priority
          draggable={false}
          className="pointer-events-none size-10 shrink-0 rounded-full object-cover ring-1 ring-border md:size-13 dark:ring-white/20"
        />
        <motion.span
          aria-hidden={compactName}
          initial={false}
          animate={
            compactName
              ? { width: 0, opacity: 0, x: -10, marginLeft: 0 }
              : { width: "auto", opacity: 1, x: 0, marginLeft: 10 }
          }
          transition={{ duration: 0.32, ease: EASE }}
          className="overflow-hidden whitespace-nowrap pr-0.5 font-display text-base font-bold tracking-tight md:text-lg md:font-semibold"
        >
          {profile.name}
        </motion.span>
      </Link>

      {/* Social marks — desktop only, invisible on mobile / tablet portrait */}
      <span
        aria-hidden="true"
        className="hidden h-6 w-px shrink-0 bg-border md:h-8 lg:block dark:bg-white/60"
      />
      <div className="hidden items-center gap-0.5 lg:flex">
        {pillSocials.map((social) => (
          <a
            key={social.icon}
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            title={social.label}
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <TechIcon slug={social.icon} size={24} />
          </a>
        ))}
      </div>
      <span
        aria-hidden="true"
        className="hidden h-6 w-px shrink-0 bg-border md:h-8 lg:block dark:bg-white/60"
      />

      {/* Mobile-only divider between identity and theme */}
      <span
        aria-hidden="true"
        className="h-6 w-px shrink-0 bg-border md:h-8 lg:hidden dark:bg-white/60"
      />

      <ThemeToggle bare className="mx-0.5" />
      <span
        aria-hidden="true"
        className="h-6 w-px shrink-0 bg-border md:h-8 dark:bg-white/60"
      />

      {/* Let's Talk — icon-only on mobile, plain text+arrow on desktop (no border, never black) */}
      <Link
        href="/#contact"
        onClick={onNavigate}
        aria-label="Let’s Talk"
        className="mx-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background md:h-12 md:w-auto md:gap-2 md:px-3.5"
      >
        <ArrowUpRight className="size-6 md:size-5" strokeWidth={2.5} />
        <span className="hidden text-sm font-medium md:text-[15px] md:inline">Let’s Talk</span>
      </Link>

      <span
        aria-hidden="true"
        className="h-6 w-px shrink-0 bg-border md:h-8 dark:bg-white/60"
      />
      {action}
    </div>
  );
}

/* Circular inner-segment button (hover inverts) */
const SEGMENT_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background md:size-12";

/* Mobile-only: tuck the name away once the user is clearly scrolling, restore
   near the top. Desktop keeps the name forever. Hysteresis (hide >96px, show
   <32px) stops flicker around the threshold. */
function useCompactName() {
  const [isMobile, setIsMobile] = React.useState(false);
  const [compact, setCompact] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      setIsMobile(mq.matches);
      if (!mq.matches) setCompact(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (!isMobile) return;
    const onScroll = () => {
      const y = window.scrollY;
      setCompact((prev) => (prev ? y > 32 : y > 96));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  return isMobile && compact;
}

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const compactName = useCompactName();

  /* Scroll lock that freezes the page exactly where it is (iOS-safe).
     Plain body overflow:hidden lets iOS Safari reset/clamp the scroll and lets
     touches scroll the page behind the overlay — so the hero "jumps" when the
     menu closes. Pinning body with top:-scrollY freezes it pixel-perfect and
     unlock restores the exact position instantly (bypassing the global
     scroll-behavior: smooth). */
  React.useEffect(() => {
    if (!open) return;
    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const prev = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
    };
    body.style.position = "fixed";
    body.style.left = "0";
    body.style.right = "0";
    body.style.top = `-${scrollY}px`;
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      const prevBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      html.style.scrollBehavior = prevBehavior;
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
      {/* Floating pill — die-hard fixed in place, identical at every scroll position.
          Mobile: safe-area + 16px — the 8-pt-grid / HIG-standard edge margin, so the
          pill clears the notch with real breathing room; desktop keeps 24px. */}
      <header className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)_+_1rem)] z-50 flex justify-center px-4 md:top-6">
        <motion.div
          initial={{ y: -72, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="pointer-events-auto"
        >
          <IdentityBar
            compactName={compactName}
            action={
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={open}
                className={SEGMENT_BUTTON + " mr-1"}
              >
                <Menu className="size-6 md:size-[18px]" />
              </button>
            }
          />
        </motion.div>
      </header>

      {/* ------------------- Fullscreen menu (all devices) ------------------ */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 z-[70] flex flex-col bg-background"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            {/* Overlay header — same combined pill, X replaces the menu icon.
                Geometry mirrors the floating header exactly (same top padding,
                same px-4) so the pill never shifts when the menu opens/closes. */}
            <div className="flex shrink-0 justify-center px-4 pt-[calc(env(safe-area-inset-top,0px)_+_1rem)] md:pt-6">
              <IdentityBar
                onNavigate={() => setOpen(false)}
                compactName={compactName}
                action={
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className={SEGMENT_BUTTON + " mr-1"}
                  >
                    <X className="size-6 md:size-[18px]" />
                  </button>
                }
              />
            </div>

            <nav
              aria-label="Site"
              className="mx-auto flex w-full max-w-xl flex-1 flex-col overflow-y-auto px-8 py-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:max-w-3xl md:py-8 lg:max-w-4xl"
            >
              {/* my-auto = safe centering: centers when it fits, scrolls from the
                  top when it doesn't (justify-center would clip both ends) */}
              <div className="my-auto">
                {navItems.map((item, i) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: 0.03 + i * 0.03, ease: EASE }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-4 border-b border-border py-4 transition-opacity active:opacity-60 md:py-[min(18px,2vh)]"
                    >
                      <span className="font-mono text-xs text-muted-foreground">
                        0{i + 1}
                      </span>
                      <span className="font-display text-3xl font-medium leading-[1.1] tracking-tight transition-transform duration-300 group-hover:translate-x-2 md:text-[min(44px,5.2vh)]">
                        {item.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.12, ease: EASE }}
              className="mx-auto flex w-full max-w-xl shrink-0 px-8 pb-8 md:max-w-3xl lg:max-w-4xl"
            >
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium transition-colors duration-300 hover:bg-foreground hover:text-background active:opacity-70"
              >
                Let’s Talk
                <ArrowUpRight className="size-4" />
              </Link>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
