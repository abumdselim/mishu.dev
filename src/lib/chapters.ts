/* ==================================================================
   CHAPTERS LIB — server-safe metadata for the library chapter pages
   (/chapters/[slug]). Lives outside the client view so static params
   and metadata can read it at build time.
   ================================================================== */

export type ChapterMeta = {
  label: string;
  description: string;
  tag: string;
  accent: string;
};

export const CHAPTERS: Record<string, ChapterMeta> = {
  "case-studies": {
    label: "Case Studies",
    description:
      "Real builds, end to end — what shipped, what it cost, what it returned.",
    tag: "Case Study",
    accent: "text-flame",
  },
  research: {
    label: "Research",
    description:
      "Structured digging: systems, patterns and the evidence behind them.",
    tag: "Research",
    accent: "text-volt",
  },
  "learn-with-me": {
    label: "Learn With Me",
    description:
      "Notes written to be used — tutorials and playbooks from the bench.",
    tag: "Learn",
    accent: "text-sun",
  },
  findings: {
    label: "Findings",
    description:
      "Short, sharp results from experiments and production systems.",
    tag: "Findings",
    accent: "text-flame",
  },
  opinions: {
    label: "Opinions",
    description: "Takes with skin in the game.",
    tag: "Opinion",
    accent: "text-volt",
  },
};
