"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { TechIcon } from "@/components/icons/tech-icon";
import { ThemeToggle } from "@/components/theme-toggle";

/* One shared identity row: [avatar+name | socials (desktop) | theme | Let's Talk | action].
   Layout-only — the visual capsule (border/bg/shadow/radius/width) lives on the
   morphing shell in <Navbar/>. justify-between is a no-op at rest (zero free
   space → the pill renders exactly like the old inline-flex) and spreads the
   controls fluidly as the capsule grows into the menu panel. */
function IdentityBar({
  action,
  onNavigate,
  compactName = false,
}: {
  action: React.ReactNode;
  onNavigate?: () => void;
  compactName?: boolean;
}) {
  const { profile, pillSocials } = usePortfolio();
  return (
    <div className="flex h-12 w-full items-center justify-between md:h-16">
      {/* Identity — click goes home, nothing else; image cannot be saved/dragged */}
      <Link
        href="/"
        onClick={() => {
          onNavigate?.();
          // On home itself a plain "/" click never fires navigation — glide to top manually.
          if (window.location.pathname === "/") {
            const glide = () => window.scrollTo({ top: 0, behavior: "smooth" });
            // If the menu scroll-lock is pinning the page (menu open), glide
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
        className={`flex items-center py-1 pl-1 select-none transition-[padding] duration-300 md:pl-1.5 [-webkit-touch-callout:none] ${
          compactName ? "pr-1 md:pr-1.5" : "pr-3.5"
        }`}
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
              ? { width: 0, opacity: 0, x: -8, marginLeft: 0 }
              : { width: "auto", opacity: 1, x: 0, marginLeft: 10 }
          }
          transition={{ duration: 0.32, ease: SHEET }}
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

/* iOS-sheet easing — the butter curve for the menu morph: fast attack, long
   silky decel, zero overshoot (the capsule never wobbles). Paired with synced
   width/height durations so the corner travels one clean diagonal. */
const SHEET: [number, number, number, number] = [0.32, 0.72, 0, 1];

/* Circular inner-segment button (hover inverts) */
const SEGMENT_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-foreground hover:text-background md:size-12";

/* Mobile-only: tuck the name away once the user is clearly scrolling, restore
   near the top. Desktop keeps the name permanent. Hysteresis (hide >96px, show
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
  const { heroIntro, navItems, profile, socials } = usePortfolio();
  const [open, setOpen] = React.useState(false);
  const compactName = useCompactName();

  /* ---- Morphing-capsule bookkeeping ----
     The shell is `w-fit` at rest. Width is taken over by framer ONLY while
     morphing/open and released again once the close animation lands — resting
     pill is always pure CSS, animations are pure framer, and nothing ever
     snaps. Note: nothing animates the resting pill's width any more (the old
     scroll name-tuck did), so the capsule is perfectly still while scrolling. */
  const shellRef = React.useRef<HTMLDivElement>(null);
  const closedWRef = React.useRef(0);
  const [panelW, setPanelW] = React.useState(0);
  const [morph, setMorph] = React.useState<{ from: number } | null>(null);

  const openMenu = () => {
    const el = shellRef.current;
    const from = el ? el.offsetWidth : 0;
    closedWRef.current = from;
    const vw = window.innerWidth;
    setPanelW(Math.min(vw - 32, vw >= 768 ? 1020 : 560));
    setMorph({ from });
    setOpen(true);
  };

  const closeMenu = React.useCallback(() => {
    setMorph({ from: closedWRef.current });
    setOpen(false);
  }, []);

  /* Track the resting pill width (fonts swapping can change it) */
  React.useEffect(() => {
    const el = shellRef.current;
    if (el && !open && !morph) closedWRef.current = el.offsetWidth;
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          const el2 = shellRef.current;
          if (el2 && !open && !morph) closedWRef.current = el2.offsetWidth;
        })
        .catch(() => {});
    }
    const onResize = () => {
      const el3 = shellRef.current;
      if (el3 && !open && !morph) closedWRef.current = el3.offsetWidth;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, morph, compactName]);

  /* Scroll lock that freezes the page exactly where it is (iOS-safe).
     Plain body overflow:hidden lets iOS Safari reset/clamp the scroll and lets
     touches scroll the page behind the overlay — so the hero "jumps" when the
     menu closes. Pinning body with top:-scrollY freezes it pixel-perfect and
     unlock restores the exact position instantly (bypassing the global
     scroll-behavior: smooth).
     The scrollbar gutter is also compensated: when the desktop scrollbar is
     removed by the lock the viewport would otherwise widen and the centered
     pill would visibly hop sideways. */
  React.useEffect(() => {
    if (!open) return;
    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const gutter = Math.max(0, window.innerWidth - html.clientWidth);
    const prev = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      paddingRight: body.style.paddingRight,
    };
    body.style.position = "fixed";
    body.style.left = "0";
    body.style.right = "0";
    body.style.top = `-${scrollY}px`;
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.paddingRight = prev.paddingRight;
      const prevBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      html.style.scrollBehavior = prevBehavior;
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeMenu]);

  /* Focus hand-off: into the close button on open, back to the menu button on close */
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (open) {
      wasOpen.current = true;
      closeBtnRef.current?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      menuBtnRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  /* The capsule is always an opaque "paper" surface. A 24px backdrop-blur used
     to sit under it; every width frame (menu morph, older name tuck) forced the
     compositor to re-blur the page behind it — shimmer and dropped frames on
     mid/low-end phones. Opaque + border + layered shadow reads the same on this
     near-white/near-black canvas, and it never costs a repaint. */
  return (
    <MotionConfig reducedMotion="user">
      {/* Dim scrim behind the capsule — click anywhere outside closes */}
      <AnimatePresence>
        {open ? (
          <motion.button
            key="scrim"
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-[45] cursor-default bg-black/25 dark:bg-black/50"
          />
        ) : null}
      </AnimatePresence>

      {/* Floating pill — die-hard fixed in place, identical at every scroll position.
          Mobile: safe-area + 16px — the 8-pt-grid / HIG-standard edge margin, so the
          pill clears the notch with real breathing room; desktop keeps 24px. */}
      <header className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)_+_1rem)] z-50 flex justify-center px-4 md:top-6 md:px-6">
        {/* Entrance is a plain fade — no slide. A transform on a fixed layer
            that also sat above page content used to read as a "pop" on slow
            devices; the capsule now simply appears. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="pointer-events-auto"
        >
          {/* THE MORPHING CAPSULE — the pill itself becomes the menu.
              Width + corner radius animate between the resting pill and the
              expanded panel; the row inside spreads (justify-between) as the
              capsule grows, and the menu unfolds from under the same row —
              one continuous surface, nothing cross-fades, nothing jumps. */}
          <motion.div
            ref={shellRef}
            role={open ? "dialog" : undefined}
            aria-modal={open ? true : undefined}
            aria-label={open ? "Site menu" : undefined}
            initial={false}
            animate={{
              width: open ? panelW : morph ? morph.from : undefined,
              borderRadius: open ? 28 : 999,
            }}
            transition={
              open
                ? {
                    width: { duration: 0.5, ease: SHEET },
                    borderRadius: { duration: 0.5, ease: SHEET },
                  }
                : {
                    width: { duration: 0.38, ease: SHEET },
                    borderRadius: { duration: 0.38, ease: SHEET },
                  }
            }
            onAnimationComplete={() => {
              if (!open) {
                const el = shellRef.current;
                if (el) closedWRef.current = el.offsetWidth;
                setMorph(null); // release width back to CSS w-fit
              }
            }}
            className="w-fit max-w-[calc(100vw-2rem)] overflow-hidden border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-6px_rgba(0,0,0,0.12),0_20px_48px_-12px_rgba(0,0,0,0.14)] md:max-w-[calc(100vw-3rem)] dark:border-white/60 dark:bg-background dark:shadow-[0_1px_2px_rgba(0,0,0,0.6),0_12px_32px_-8px_rgba(0,0,0,0.55)]"
          >
            <IdentityBar
              compactName={compactName}
              onNavigate={closeMenu}
              action={
                <button
                  ref={open ? closeBtnRef : menuBtnRef}
                  type="button"
                  onClick={open ? closeMenu : openMenu}
                  aria-label={open ? "Close menu" : "Open menu"}
                  aria-haspopup="dialog"
                  aria-expanded={open}
                  className={SEGMENT_BUTTON + " relative mr-1"}
                >
                  {/* Two stacked glyphs cross-fade in place. The old
                      AnimatePresence/popLayout swap measured layout mid-flight,
                      which nudged the button by a sub-pixel on every toggle. */}
                  <span className="relative grid size-6 place-items-center md:size-[18px]">
                    <Menu
                      className={
                        "absolute inset-0 size-full transition-[opacity,transform] duration-200 " +
                        (open
                          ? "rotate-90 scale-90 opacity-0"
                          : "rotate-0 scale-100 opacity-100")
                      }
                    />
                    <X
                      className={
                        "absolute inset-0 size-full transition-[opacity,transform] duration-200 " +
                        (open
                          ? "rotate-0 scale-100 opacity-100"
                          : "-rotate-90 scale-90 opacity-0")
                      }
                    />
                  </span>
                </button>
              }
            />

            {/* Menu unfolds from under the pill row */}
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: "auto",
                    opacity: 1,
                    transition: {
                      height: { duration: 0.5, ease: SHEET },
                      opacity: { duration: 0.26, ease: "easeOut" },
                    },
                  }}
                  exit={{
                    height: 0,
                    opacity: 0,
                    transition: {
                      height: { duration: 0.36, ease: SHEET },
                      opacity: { duration: 0.15, ease: "linear" },
                    },
                  }}
                  className="overflow-hidden"
                >
                  <nav
                    aria-label="Site"
                    className="max-h-[calc(100svh-8rem)] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    <div className="px-4 pt-1 md:grid md:grid-cols-[1fr_340px] md:gap-x-12 md:px-6 md:pt-2">
                      {/* Primary pages — left column */}
                      <div>
                        {navItems.map((item, i) => (
                          <motion.div
                            key={item.href}
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.08 + i * 0.03, ease: SHEET }}
                          >
                            <Link
                              href={item.href}
                              onClick={closeMenu}
                              className="group flex items-baseline gap-4 border-b border-border px-2 py-3.5 transition-opacity active:opacity-60 last:border-b-0 md:px-3"
                            >
                              <span className="font-mono text-xs text-muted-foreground md:text-[13px]">
                                0{i + 1}
                              </span>
                              <span className="font-display text-2xl font-medium leading-[1.1] tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 md:text-3xl">
                                {item.label}
                              </span>
                            </Link>
                          </motion.div>
                        ))}
                      </div>

                      {/* Socials + info — right column fills the desktop panel */}
                      <aside className="hidden flex-col border-l border-border pl-10 md:flex">
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3, delay: 0.16 }}
                          className="pb-1.5 pt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
                        >
                          Socials
                        </motion.p>
                        {socials.map((social, i) => (
                          <motion.div
                            key={social.label}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.16 + i * 0.035, ease: SHEET }}
                          >
                            <a
                              href={social.href}
                              target={social.href.startsWith("http") ? "_blank" : undefined}
                              rel="noreferrer"
                              className="group flex items-center gap-3 border-b border-border py-2.5 transition-opacity active:opacity-60"
                            >
                              <TechIcon slug={social.icon} size={16} className="text-muted-foreground" />
                              <span className="shrink-0 text-sm font-medium">{social.label}</span>
                              <span className="ml-auto min-w-0 truncate pl-2 font-mono text-xs text-muted-foreground">
                                {social.handle}
                              </span>
                              <ArrowUpRight className="size-3.5 shrink-0 -translate-x-0.5 translate-y-0.5 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                            </a>
                          </motion.div>
                        ))}
                        <motion.div
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.36,
                            delay: 0.16 + socials.length * 0.035,
                            ease: SHEET,
                          }}
                          className="mt-auto pt-5"
                        >
                          <p className="pb-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                            Info
                          </p>
                          <div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5">
                            <span className="shrink-0 text-sm font-medium">Location</span>
                            <span className="truncate font-mono text-xs text-muted-foreground">
                              {profile.location} · {profile.timezone}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 py-2.5">
                            <span className="text-sm font-medium">Status</span>
                            <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                              <span className="relative flex size-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                              </span>
                              {heroIntro.cta.status}
                            </span>
                          </div>
                        </motion.div>
                      </aside>
                    </div>

                    {/* CTA — anchored across the full panel width */}
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.08 + navItems.length * 0.03,
                        ease: SHEET,
                      }}
                      className="px-4 pb-4 pt-3 md:px-6 md:pb-6"
                    >
                      <Link
                        href="/#contact"
                        onClick={closeMenu}
                        className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-background transition-opacity duration-300 hover:opacity-85 active:opacity-80"
                      >
                        Let’s Talk
                        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    </motion.div>
                  </nav>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </header>
    </MotionConfig>
  );
}
