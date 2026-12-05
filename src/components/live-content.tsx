"use client";

/* ==================================================================
   LIVE CONTENT PROVIDER — the bridge between the Telegram bot and the
   live site. On mount the page fetches /api/live-content (served by
   the site worker from the shared KV namespace). If the bot has
   published newer content, every section re-renders with it; if the
   fetch fails or nothing was ever published, the build-time static
   content stays — the site never depends on the bot being reachable.

   Content edited from Telegram goes live within seconds, with no
   rebuild and no GitHub dependency. Rebuilds simply bake the same
   values into the static export (and into SEO metadata).
   ================================================================== */

import * as React from "react";
import staticPortfolio from "../../content/portfolio.json";
import staticPostsJson from "../../content/blog-posts.json";
import type {
  SocialLink,
  NavItem,
  Service,
  ExperienceItem,
  Venture,
  SkillGroup,
  SectionHeading,
  Chapter,
} from "@/lib/portfolio-data";
import type { Post } from "@/lib/blog-posts";

type HeroIntro = typeof staticPortfolio.heroIntro;

export type PortfolioData = {
  profile: typeof staticPortfolio.profile;
  socials: SocialLink[];
  pillSocials: SocialLink[];
  navItems: NavItem[];
  heroPlate: { label: string; value: string }[];
  heroIntro: HeroIntro;
  marqueeItems: string[];
  services: Service[];
  experience: ExperienceItem[];
  ventures: Venture[];
  skillGroups: SkillGroup[];
  sections: Record<string, SectionHeading>;
  /** Live bot payloads may predate the chapters strip — the consumer
      falls back to the build-time list when this is undefined. */
  chapters?: Chapter[];
};

type LiveMeta = {
  updatedAt?: string | null;
  syncedAt?: string | null;
  lastCommit?: string | null;
  syncPending?: boolean;
};

type LivePayload = {
  portfolio: PortfolioData | null;
  posts: { posts: Post[] } | null;
  meta?: LiveMeta;
};

const LiveContext = React.createContext<LivePayload | null>(null);

export function LiveContentProvider({ children }: { children: React.ReactNode }) {
  const [live, setLive] = React.useState<LivePayload | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/live-content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: LivePayload | null) => {
        if (!cancelled && j && (j.portfolio || j.posts)) setLive(j);
      })
      .catch(() => {
        /* static content remains */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <LiveContext.Provider value={live}>{children}</LiveContext.Provider>;
}

function useLive(): LivePayload | null {
  return React.useContext(LiveContext);
}

/** The live portfolio content when the bot has published any, else the
    build-time content. Same shape either way. */
export function usePortfolio(): PortfolioData {
  const live = useLive();
  return (live?.portfolio ?? (staticPortfolio as PortfolioData)) as PortfolioData;
}

/** The live post list when the bot has published any, else the build-time list. */
export function usePosts(): Post[] {
  const live = useLive();
  return (live?.posts?.posts ?? (staticPosts as Post[])) as Post[];
}

/** Timestamp of the last live edit, null when no live edits exist. */
export function useLiveUpdatedAt(): string | null {
  const live = useLive();
  return live?.meta?.updatedAt ?? null;
}

const staticPosts = staticPostsJson.posts as Post[];
