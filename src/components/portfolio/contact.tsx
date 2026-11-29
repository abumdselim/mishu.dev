"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { usePortfolio } from "@/components/live-content";
import { Reveal } from "./reveal";
import { Corners } from "./corners";
import { TechIcon } from "@/components/icons/tech-icon";

export function Contact() {
  const { profile, sections, socials } = usePortfolio();
  const [copied, setCopied] = React.useState(false);

  const copyEmail = async () => {
    const legacyCopy = () => {
      const ta = document.createElement("textarea");
      ta.value = profile.email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        legacyCopy();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      if (legacyCopy()) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
      // Otherwise the mailto link beside it still works
    }
  };

  return (
    <section
      id="contact"
      className="noise relative scroll-mt-24 overflow-hidden"
      aria-label="Contact"
    >
      <div className="bg-grid-fade absolute inset-0" aria-hidden="true" />

      <div className="relative z-[2] mx-auto w-full max-w-6xl px-5 py-28 md:px-8 md:py-40">
        <Reveal>
          <p className="text-center font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {sections.contact.index} — {sections.contact.eyebrow}
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="mx-auto mt-8 max-w-4xl text-center font-display text-balance text-[clamp(2.6rem,7.5vw,6rem)] font-semibold leading-[1.02] tracking-[-0.025em]">
            {sections.contact.title1}{" "}
            <span className="text-outline">{sections.contact.title2Outline}</span>
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-8 max-w-xl text-center text-base leading-relaxed text-muted-foreground">
            {sections.contact.description}
          </p>
        </Reveal>

        {/* Transmission card */}
        <Reveal delay={0.24}>
          <div className="relative mx-auto mt-14 max-w-[720px]">
            <Corners />
            <div className="border border-border bg-background/80 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-border px-6 py-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                  {sections.contact.cardLabel}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  <span className="animate-tick size-1.5 rounded-full bg-foreground" aria-hidden="true" />
                  {sections.contact.onlineLabel}
                </span>
              </div>

              <div className="flex flex-col items-stretch gap-4 p-6 sm:flex-row sm:items-center">
                <motion.div whileTap={{ scale: 0.97 }} className="flex-1">
                  <a
                    href={`mailto:${profile.email}`}
                    className="group flex items-center justify-between gap-3 border border-foreground bg-foreground px-6 py-4 font-mono text-sm text-background transition-opacity hover:opacity-85"
                  >
                    {profile.email}
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </motion.div>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address to clipboard"
                  className="inline-flex items-center justify-center gap-2.5 border border-border px-6 py-4 font-mono text-sm transition-colors duration-300 hover:bg-foreground hover:text-background active:bg-muted/60"
                >
                  {copied ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 divide-y divide-border border-t border-border md:grid-cols-5 md:divide-x md:divide-y-0">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col gap-1.5 px-4 py-4 transition-colors duration-300 hover:bg-muted/50 active:bg-muted/50"
                  >
                    <span className="flex items-center gap-2.5">
                      <TechIcon slug={social.icon} size={16} />
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                        {social.label}
                      </span>
                    </span>
                    <span className="truncate font-mono text-[10px] text-muted-foreground">
                      {social.handle}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.32}>
          <p className="mt-14 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground/70">
            Based in {profile.location} — {profile.timezone} · Working worldwide
          </p>
        </Reveal>
      </div>
    </section>
  );
}
