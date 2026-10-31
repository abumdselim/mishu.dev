/* ==================================================================
   PORTFOLIO DATA
   ------------------------------------------------------------------
   Every section of the site reads from this single file; the blog
   reads from blog-posts.ts. The content below is the owner's real
   information — no mock data. Fields the owner has not provided
   (dates, metrics, locations, stacks) are intentionally left empty.
   ================================================================== */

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

/* ------------------------------- Profile ------------------------- */

export const profile = {
  name: "Mishu",
  firstName: "Mishu",
  legalName: "Abu Md Selim",
  initials: "MS",
  role: "Software Engineer & Entrepreneur",
  location: "Chittagong, Bangladesh",
  timezone: "GMT +6",
  timezoneName: "Asia/Dhaka",
  email: "hi@mishu.dev",
  officeEmail: "mishu@intactic.net",
  currently: "Founder & CTO at Intactic",
  focus: "Building AI-native systems — what comes after software",
  resumeUrl: "#",
  bio: [
    "I’m a software engineer and entrepreneur based in Chittagong, Bangladesh. My work sits at the intersection of clean engineering and commercial thinking — I care as much about elegant architecture as I do about finding the market that makes it matter. Most of what I build today is AI-native: systems designed for what comes after software.",
    "I am co-founder of Intactic Group, the group company behind the Intactic ventures, and founder & CTO of Intactic, which builds workflow automation for operations teams. I have also founded Chattametro, an e-commerce venture, and Shamlai, offline-first and AI-driven shop management software. Alongside building, I write engineering notes and essays — some of them live on this site.",
  ],
};

export const socials: SocialLink[] = [
  { label: "GitHub", handle: "@abumdselim", href: "https://github.com/abumdselim", icon: "github" },
  { label: "LinkedIn", handle: "in/selimabumd", href: "https://linkedin.com/in/selimabumd", icon: "linkedin" },
  { label: "X", handle: "@mishu.exists", href: "https://x.com/mishu.exists", icon: "x" },
  { label: "Email", handle: profile.email, href: `mailto:${profile.email}`, icon: "mail" },
  { label: "Office", handle: profile.officeEmail, href: `mailto:${profile.officeEmail}`, icon: "mail" },
];

/* Links rendered as icons inside the floating pill — desktop only.
   Edit the href values here and the pill updates together. */
export const pillSocials: SocialLink[] = [
  { label: "GitHub", handle: "@abumdselim", href: "https://github.com/abumdselim", icon: "github" },
  { label: "LinkedIn", handle: "in/selimabumd", href: "https://linkedin.com/in/selimabumd", icon: "linkedin" },
  { label: "Instagram", handle: "@mishu.exists", href: "https://instagram.com/mishu.exists", icon: "instagram" },
];

export const navItems: NavItem[] = [
  { label: "Index", href: "/#top" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Ventures", href: "/#ventures" },
  { label: "Writing", href: "/#writing" },
  { label: "Contact", href: "/#contact" },
];

/* ------------------------------ Hero plate ------------------------ */

export const heroPlate = [
  { label: "Role", value: "Software Engineer & Entrepreneur" },
  { label: "Base", value: "Chittagong, Bangladesh — GMT+6" },
  { label: "Trajectory", value: "AI-native systems · Post-SaaS products" },
  { label: "Status", value: "Open for select work" },
];

/* ------------------------------ Hero intro ------------------------ */

export const heroIntro = {
  name: "Mishu",
  aliasLines: ["A Wanderer", "Or a Pied Crested Cuckoo"],
  intro: {
    before: "Hi, I am ",
    legal: "Abu Md Selim",
    middle: " in my legal identity, but known as ",
    nick: "Mishu",
    after: " to most of you guys.",
  },
};

export const marqueeItems: string[] = [
  "typescript",
  "react",
  "nextdotjs",
  "nodedotjs",
  "go",
  "postgresql",
  "redis",
  "graphql",
  "docker",
  "kubernetes",
  "amazonwebservices",
  "terraform",
];

/* ------------------------------ Services ------------------------- */

export const services: Service[] = [
  {
    index: "01",
    title: "Full-Stack Engineering",
    oneLiner: "Products designed, built and shipped end-to-end.",
    detail:
      "From database schema and APIs to pixel-perfect, accessible interfaces — production systems with the polish of a design-led team. I own the whole slice, so decisions stay fast and coherent.",
    deliverables: ["Architecture & schema design", "Web applications", "APIs & integrations", "Performance & accessibility"],
    stack: ["typescript", "nextdotjs", "postgresql", "amazonwebservices"],
  },
  {
    index: "02",
    title: "Product & Venture Building",
    oneLiner: "Zero-to-one, then the messy middle.",
    detail:
      "Validation, MVP scoping, go-to-market and the messy middle in between — first-hand founder experience from four ventures: Intactic Group, Intactic, Chattametro and Shamlai.",
    deliverables: ["MVP scoping & validation", "Go-to-market strategy", "Pricing & packaging", "Fundraising materials"],
    stack: ["stripe", "vercel", "github", "figma"],
  },
  {
    index: "03",
    title: "Technical Leadership",
    oneLiner: "Teams that ship with confidence.",
    detail:
      "I set engineering culture, review architecture and keep quality high without slowing anyone down. Hiring bars, review rituals and mentoring systems — built to outlast my involvement.",
    deliverables: ["Engineering culture & rituals", "Architecture review", "Hiring & mentoring", "Incident readiness"],
    stack: ["githubactions", "kubernetes", "grafana", "sentry"],
  },
];

/* ----------------------------- Experience ------------------------ */

export const experience: ExperienceItem[] = [
  {
    period: "",
    years: "",
    role: "Co-Founder",
    company: "Intactic Group",
    location: "",
    type: "",
    summary: "Co-founded the Intactic Group.",
    highlights: [],
    stack: [],
  },
  {
    period: "",
    years: "",
    role: "Founder & CTO",
    company: "Intactic",
    location: "",
    type: "",
    summary: "Founded Intactic — workflow automation for operations teams.",
    highlights: [],
    stack: [],
  },
  {
    period: "",
    years: "",
    role: "Founder",
    company: "Chattametro",
    location: "",
    type: "",
    summary: "Founded Chattametro, an e-commerce venture.",
    highlights: [],
    stack: [],
  },
  {
    period: "",
    years: "",
    role: "Founder",
    company: "Shamlai",
    location: "",
    type: "",
    summary: "Founded Shamlai — offline-first, AI-driven shop management software.",
    highlights: [],
    stack: [],
  },
];

/* ------------------------------ Ventures ------------------------- */

export const ventures: Venture[] = [
  {
    slug: "intactic-group",
    name: "Intactic Group",
    tagline: "The parent group of the Intactic companies.",
    description:
      "Co-founded by Mishu — the group company behind the Intactic ventures.",
    year: "",
    hq: "",
    role: "Co-Founder",
    href: "https://intacticgroup.com",
    status: "Active",
    metrics: [],
  },
  {
    slug: "intactic",
    name: "Intactic",
    tagline: "Workflow automation for operations teams.",
    description:
      "Founded and led as CTO by Mishu — workflow automation for operations teams.",
    year: "",
    hq: "",
    role: "Founder & CTO",
    href: "https://intactic.net",
    status: "Active",
    metrics: [],
  },
  {
    slug: "chattametro",
    name: "Chattametro",
    tagline: "E-commerce venture.",
    description: "An e-commerce venture founded by Mishu.",
    year: "",
    hq: "",
    role: "Founder",
    href: "https://chattametro.com",
    status: "Active",
    metrics: [],
  },
  {
    slug: "shamlai",
    name: "Shamlai",
    tagline: "Offline-first, AI-driven shop management software.",
    description: "Shop management software — offline-first and AI-driven.",
    year: "",
    hq: "",
    role: "Founder",
    href: "https://shamlai.app",
    status: "Active",
    metrics: [],
  },
];

/* ------------------------------- Skills -------------------------- */

export const skillGroups: SkillGroup[] = [
  {
    title: "Core Languages",
    caption: "Spoken fluently",
    items: ["typescript", "javascript", "go", "python", "rust", "gnubash"],
  },
  {
    title: "Frontend",
    caption: "Where products meet people",
    items: ["react", "nextdotjs", "tailwindcss", "framer", "storybook", "vitest"],
  },
  {
    title: "Backend & Data",
    caption: "Where products earn trust",
    items: ["nodedotjs", "postgresql", "redis", "graphql", "prisma", "clickhouse"],
  },
  {
    title: "Cloud & DevOps",
    caption: "Where products stay up",
    items: ["amazonwebservices", "docker", "kubernetes", "terraform", "githubactions", "vercel"],
  },
];
