/* ==================================================================
   PORTFOLIO DATA — types live here, the content lives in
   content/portfolio.json (managed by @the1dererbot, the personal bot).
   The bot edits the JSON and commits; Cloudflare rebuilds the site.
   ================================================================== */

import data from "../../content/portfolio.json";

export type SectionHeading = {
  index: string;
  eyebrow: string;
  meta: string;
  title1: string;
  title2: string;
  title2Outline: string;
  description?: string;
  cardLabel?: string;
  onlineLabel?: string;
};

export type NavItem = { label: string; href: string };
export type SocialLink = { label: string; handle: string; href: string; icon: string };
export type Service = {
  index: string;
  title: string;
  oneLiner: string;
  detail: string;
  deliverables: string[];
  stack: string[];
};
export type ExperienceItem = {
  period: string;
  years: string;
  role: string;
  company: string;
  location: string;
  type: string;
  summary: string;
  highlights: string[];
  stack: string[];
};
export type VentureStatus = "Active" | "Acquired" | "Exited" | "Stealth";
export type Venture = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  year: string;
  hq: string;
  role: string;
  href: string;
  status: VentureStatus;
  metrics: { value: string; label: string }[];
};
export type SkillGroup = { title: string; caption: string; items: string[] };
export type Chapter = {
  label: string;
  slug: string;
  href: string;
  icon: string;
  accent: string;
};

export const profile = data.profile;
export const socials: SocialLink[] = data.socials;
export const pillSocials: SocialLink[] = data.pillSocials;
export const navItems: NavItem[] = data.navItems;
export const heroPlate = data.heroPlate as { label: string; value: string }[];
export const heroIntro = data.heroIntro as typeof data.heroIntro & {
  cta: {
    status: string;
    primary: string;
    primaryHref: string;
    secondary: string;
    secondaryHref: string;
    scrollLabel: string;
  };
};

export const sections = data.sections as Record<string, SectionHeading>;
export const marqueeItems: string[] = data.marqueeItems;
export const services: Service[] = data.services;
export const experience: ExperienceItem[] = data.experience;
export const ventures = data.ventures as Venture[];
export const skillGroups: SkillGroup[] = data.skillGroups;
export const chapters: Chapter[] = data.chapters;
