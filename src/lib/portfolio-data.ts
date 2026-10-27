/* ==================================================================
   PORTFOLIO DATA
   ------------------------------------------------------------------
   Every section of the site reads from this single file.
   Replace the mock values below with your real information and the
   whole site — homepage, project pages, blog — updates together.
   ================================================================== */

export type NavItem = { label: string; href: string };
export type SocialLink = { label: string; handle: string; href: string; icon: string };
export type Stat = { value: number; suffix: string; label: string; note: string };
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
  status: VentureStatus;
  metrics: { value: string; label: string }[];
};
export type ProjectPattern =
  | "stripes"
  | "dots"
  | "rings"
  | "checker"
  | "grid"
  | "bars"
  | "hatch";
export type Project = {
  slug: string;
  index: string;
  title: string;
  kind: string;
  tagline: string;
  year: string;
  role: string;
  status: string;
  timeline: string;
  stack: string[];
  pattern: ProjectPattern;
  overview: string;
  challenge: string;
  approach: string[];
  outcome: string;
  metrics: { value: string; label: string }[];
  href: string;
};
export type SkillGroup = { title: string; caption: string; items: string[] };
export type Testimonial = { quote: string; name: string; title: string };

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
  currently: "Founder & CEO at Intactic",
  focus: "Building AI-native systems — what comes after software",
  resumeUrl: "#",
  bio: [
    "I’m a software engineer and entrepreneur who has spent the last eight years turning ideas into products people rely on every day. My work sits at the intersection of clean engineering and commercial thinking — I care as much about elegant architecture as I do about finding the market that makes it matter.",
    "Today I lead Intactic, a workflow-automation company I founded in 2021. Before that I shipped fintech infrastructure used by millions, and learned the hard way that shipping is a habit — not an event. When I’m not building, I write about engineering leadership and mentor early-stage founders across South Asia.",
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
  { label: "Work", href: "/#work" },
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

/* ------------------------------- Stats --------------------------- */

export const stats: Stat[] = [
  { value: 8, suffix: "+", label: "Years in production", note: "Shipping since 2015" },
  { value: 40, suffix: "+", label: "Products delivered", note: "Client & personal" },
  { value: 3, suffix: "", label: "Ventures founded", note: "One acquired" },
  { value: 2, suffix: "M+", label: "Users reached", note: "Across all products" },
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
      "Validation, MVP scoping, go-to-market and the messy middle in between. Three founded ventures have taught me what spreadsheets never will — I bring that scar tissue to every new product.",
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
    period: "2021 — Present",
    years: "’21—’25",
    role: "Founder & CEO",
    company: "Intactic",
    location: "Chittagong, BD",
    type: "Full-time",
    summary:
      "Leading a 12-person team building workflow automation for operations teams.",
    highlights: [
      "Grew ARR from $0 to $1.2M in 30 months with a lean, profitable team",
      "Designed and shipped the core automation engine used by 300+ companies",
      "Raised a $750K pre-seed round from regional angels and funds",
    ],
    stack: ["typescript", "nextdotjs", "postgresql", "amazonwebservices"],
  },
  {
    period: "2018 — 2021",
    years: "’18—’21",
    role: "Senior Software Engineer",
    company: "Vertex Systems",
    location: "Remote",
    type: "Full-time",
    summary:
      "Fintech infrastructure powering payments for marketplaces across South-East Asia.",
    highlights: [
      "Led the payments core team through 10x transaction-volume growth",
      "Cut p99 API latency by 62% by re-architecting the ledger service",
      "Mentored six engineers — two have since become team leads",
    ],
    stack: ["go", "kubernetes", "redis", "grpc"],
  },
  {
    period: "2016 — 2018",
    years: "’16—’18",
    role: "Software Engineer",
    company: "Cloudline",
    location: "Singapore",
    type: "Full-time",
    summary:
      "Built customer-facing analytics for a cloud-cost management platform.",
    highlights: [
      "Shipped the real-time dashboard product that drove $4M in new ARR",
      "Introduced end-to-end testing that cut regression bugs by half",
    ],
    stack: ["react", "nodedotjs", "clickhouse"],
  },
  {
    period: "2015 — 2016",
    years: "’15—’16",
    role: "Junior Developer",
    company: "PixelForge Studio",
    location: "Dhaka, BD",
    type: "Full-time",
    summary:
      "First engineering role — agency work across a dozen client products.",
    highlights: [
      "Delivered 14 client sites and apps, two of which won national awards",
      "Learned to ship fast, communicate clearly, and own outcomes",
    ],
    stack: ["javascript", "php", "mysql"],
  },
];

/* ------------------------------ Ventures ------------------------- */

export const ventures: Venture[] = [
  {
    slug: "intactic",
    name: "Intactic",
    tagline: "Workflow automation for operations teams.",
    description:
      "Founded in 2021 after one too many 2 a.m. spreadsheet incidents. Intactic automates the repetitive operational work that slows companies down — today trusted by 300+ businesses.",
    year: "2021",
    hq: "Chittagong",
    role: "Founder & CEO",
    status: "Active",
    metrics: [
      { value: "$1.2M", label: "ARR" },
      { value: "300+", label: "Customers" },
      { value: "12", label: "Team" },
    ],
  },
  {
    slug: "loopcart",
    name: "LoopCart",
    tagline: "One-click checkout for emerging-market e-commerce.",
    description:
      "Built the checkout layer local merchants actually needed — cash-on-delivery aware, mobile-first, and fast. Bootstrapped to profitability and acquired in 2020.",
    year: "2018",
    hq: "Chittagong",
    role: "Co-founder & CTO",
    status: "Acquired",
    metrics: [
      { value: "40K", label: "Monthly orders" },
      { value: "8mo", label: "To profitability" },
      { value: "2020", label: "Acquired" },
    ],
  },
  {
    slug: "craftbase",
    name: "Craftbase",
    tagline: "A learning platform for aspiring developers.",
    description:
      "What began as weekend mentoring became a community of 25,000 developers taking structured, project-based courses in Bangla and English.",
    year: "2022",
    hq: "Remote",
    role: "Founder",
    status: "Active",
    metrics: [
      { value: "25K", label: "Learners" },
      { value: "120", label: "Hours of content" },
      { value: "4.9", label: "Avg. rating" },
    ],
  },
];

/* ------------------------------ Projects ------------------------- */

export const projects: Project[] = [
  {
    slug: "pulse",
    index: "01",
    title: "Pulse",
    kind: "Analytics platform",
    tagline: "Real-time product analytics with sub-second queries over billions of events.",
    year: "2024",
    role: "Design & Backend Lead",
    status: "In production",
    timeline: "6 months",
    stack: ["nextdotjs", "clickhouse", "socketdotio", "redis"],
    pattern: "dots",
    overview:
      "Pulse is the analytics platform I always wished Vertex had — a real-time dashboard where product teams ask questions of billions of events and get answers before their coffee cools. Every chart streams live, every query lands under a second.",
    challenge:
      "Traditional analytics stacks batch events into warehouse tables and answer minutes — sometimes hours — late. Product teams were making yesterday’s decisions with yesterday’s data, and the existing real-time options priced themselves out of reach for a mid-stage company.",
    approach: [
      "Designed a ClickHouse materialized-view schema that pre-aggregates the ninety percent of queries teams actually ask",
      "Built a WebSocket fan-out layer that pushes live updates to every open dashboard without polling",
      "Wrote a query planner that rewrites ad-hoc questions into the pre-aggregated shapes, with graceful fallback",
      "Shipped a dashboard UI where every chart updates in place — no spinners, no refresh, no jumping layouts",
    ],
    outcome:
      "Pulse now ingests 1.2 billion events a day across 40+ customer workspaces and holds a p95 query latency of 180ms. It replaced two third-party tools and became the single source of truth for product reviews.",
    metrics: [
      { value: "1.2B", label: "Events / day" },
      { value: "180ms", label: "p95 query" },
      { value: "40+", label: "Workspaces" },
    ],
    href: "/work/pulse",
  },
  {
    slug: "ledgerly",
    index: "02",
    title: "Ledgerly",
    kind: "Open-source billing engine",
    tagline: "A double-entry billing engine for SaaS — usage-based pricing without the headache.",
    year: "2024",
    role: "Creator & Maintainer",
    status: "Open source",
    timeline: "Ongoing",
    stack: ["typescript", "stripe", "postgresql", "prisma"],
    pattern: "stripes",
    overview:
      "Ledgerly is an open-source, double-entry billing engine for SaaS products. It treats every cent as a ledger entry — so usage-based pricing, credits, proration and refunds reconcile exactly, instead of approximately.",
    challenge:
      "Every SaaS team rebuilds the same broken billing logic: floating-point money, mystery proration, invoices that never quite match the meter. I watched three companies ship incorrect invoices and decided the industry needed a boring, correct primitive it could just adopt.",
    approach: [
      "Modeled money as integer minor units and balances as append-only double-entry journal lines",
      "Implemented proration and credits as pure functions over the journal — every invoice is reproducible from history",
      "Integrated Stripe as a payment rail while keeping all state authoritative in Postgres, not in Stripe",
      "Published with a test suite of 900+ cases covering the invoices-that-ruined-my-weekend hall of fame",
    ],
    outcome:
      "Ledgerly is now the billing backbone for dozens of indie SaaS products, with 4.2K GitHub stars and a contributor base that keeps the invoice edge cases — all of them — covered.",
    metrics: [
      { value: "4.2K", label: "GitHub stars" },
      { value: "38K", label: "Weekly downloads" },
      { value: "900+", label: "Test cases" },
    ],
    href: "/work/ledgerly",
  },
  {
    slug: "shipmate",
    index: "03",
    title: "Shipmate",
    kind: "Deployment CLI",
    tagline: "Zero-config deployment — from git push to production in under ninety seconds.",
    year: "2023",
    role: "Creator",
    status: "In production",
    timeline: "4 months",
    stack: ["go", "docker", "kubernetes", "githubactions"],
    pattern: "bars",
    overview:
      "Shipmate is a deployment CLI that takes a repository from git push to a running, monitored production workload with no YAML, no pipeline babysitting and no platform-team ticket. Three commands, ninety seconds, done.",
    challenge:
      "Small teams drown in deployment ceremony: Dockerfiles, Helm charts, CI pipelines and a platform wiki nobody maintains. The tax is highest exactly where teams are smallest — and most of it is repeated boilerplate for the same five app shapes.",
    approach: [
      "Wrote convention-over-configuration detectors that identify app shape — Next.js, Go service, worker — from the repo itself",
      "Generated hardened Docker builds and Kubernetes manifests behind a single `shipmate up`, overridable only where needed",
      "Built progressive rollout with automatic health-gated rollback into the CLI, so bad deploys die in ninety seconds too",
      "Kept the entire tool stateless — Shipmate deploys into your cloud, holds none of your infrastructure, and costs nothing monthly",
    ],
    outcome:
      "Twelve thousand installs later, Shipmate deploys everything from side projects to production services. The median first-deploy time for a new user is 84 seconds — I keep the number on the README because it still makes me smile.",
    metrics: [
      { value: "12K", label: "Installs" },
      { value: "84s", label: "Median first deploy" },
      { value: "3", label: "Commands total" },
    ],
    href: "/work/shipmate",
  },
  {
    slug: "insight",
    index: "04",
    title: "Insight",
    kind: "AI code review",
    tagline: "AI-assisted code review that catches the logic bugs static tools miss.",
    year: "2023",
    role: "ML Engineer & Product",
    status: "Internal tool",
    timeline: "5 months",
    stack: ["python", "pytorch", "huggingface", "postgresql"],
    pattern: "rings",
    overview:
      "Insight reads every pull request at Intactic and reviews it like a senior engineer who has infinitely many coffee refills — trained on six years of our own review history, tuned to our conventions and our past mistakes.",
    challenge:
      "Generic LLM review noise trained on the whole internet buried real findings under style nitpicks. Static analyzers caught the bugs we were never going to write anyway. The gap — actual logic errors, race conditions, broken invariants — stayed wide open.",
    approach: [
      "Fine-tuned on 14,000 of our own resolved review threads, so the model learned our invariants, not the internet’s",
      "Built a retrieval layer over the codebase and incident history, grounding every comment in how the system actually behaves",
      "Ranked findings by blast radius and confidence, and suppressed anything below the bar — silence is a feature",
      "Measured against a hidden set of past real bugs: the ones that reached production before Insight existed",
    ],
    outcome:
      "Insight now catches roughly one would-be-production bug per week that static tooling never flagged. Reviewer focus shifted from typo-hunting to architecture — which was always the point.",
    metrics: [
      { value: "68%", label: "Real-bug recall" },
      { value: "1/wk", label: "Bugs caught pre-prod" },
      { value: "14K", label: "Training reviews" },
    ],
    href: "/work/insight",
  },
  {
    slug: "relay",
    index: "05",
    title: "Relay",
    kind: "Team messaging",
    tagline: "A calm, threads-first team messenger built for a distributed company of twelve.",
    year: "2022",
    role: "Designer & Engineer",
    status: "In production",
    timeline: "3 months",
    stack: ["nextdotjs", "socketdotio", "redis", "postgresql"],
    pattern: "grid",
    overview:
      "Relay is the messenger Intactic runs on internally — threads-first, searchable, and deliberately quiet. No presence theater, no unread anxiety badges: just conversations that resolve and archives that actually answer questions.",
    challenge:
      "Chat tools optimized for engagement made deep work impossible. Context lived in unsearchable scrollback, decisions evaporated in channels, and the whole team had developed a twitch for the little red dot.",
    approach: [
      "Designed around threads as the primary object — every conversation has an owner, a state and an eventual resolution",
      "Built a Redis-backed fan-out with per-device sync so switching devices never replays history you already read",
      "Implemented full-text search across threads, decisions and files with filters that match how support actually asks",
      "Deleted features ruthlessly: no typing indicators, no read receipts, one badge for things needing you — nothing else",
    ],
    outcome:
      "Relay carries every engineering and support conversation at Intactic. Median thread resolution time halved versus our old setup, and ‘it’s in the archive’ became a complete answer again.",
    metrics: [
      { value: "100%", label: "Team adoption" },
      { value: "2x", label: "Faster resolution" },
      { value: "0", label: "Anxiety badges" },
    ],
    href: "/work/relay",
  },
  {
    slug: "gridframe",
    index: "06",
    title: "Gridframe",
    kind: "Headless CMS",
    tagline: "A headless CMS with a spreadsheet soul — content modeling marketers actually enjoy.",
    year: "2022",
    role: "Engineer",
    status: "Side project",
    timeline: "4 months",
    stack: ["rust", "postgresql", "graphql", "redis"],
    pattern: "checker",
    overview:
      "Gridframe treats content like a spreadsheet that grew a conscience — columns with types, rows with workflows, and an API your frontend actually enjoys consuming. Built in Rust for the speed your marketing team will never notice but your bill will.",
    challenge:
      "Marketers live in spreadsheets; CMSs live in rigid content-type forms. Every project paid the same tax: engineers modeling content, then re-modeling it, while the marketing team waited and the spreadsheet-of-truth diverged from production.",
    approach: [
      "Built the core in Rust with Postgres as the store — column-typed content models with spreadsheet-grade keyboard interaction",
      "Exposed everything through a GraphQL layer whose schema updates live as models change, with typed migrations not vibes",
      "Added workflow states per row — draft, review, scheduled, live — so process lives in the data, not in meetings",
      "Kept the whole thing headless and self-hostable: one binary, one database, no vendor dashboard required",
    ],
    outcome:
      "Gridframe powers content for a handful of sites including my own. It remains my favorite proof that choosing boring, fast primitives — Rust, Postgres, one binary — is a feature users can feel.",
    metrics: [
      { value: "1", label: "Binary deploy" },
      { value: "11ms", label: "Median API read" },
      { value: "5+", label: "Sites in production" },
    ],
    href: "/work/gridframe",
  },
];

/* ------------------------------- Skills -------------------------- */

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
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

/* ---------------------------- Testimonials ----------------------- */

export const testimonials: Testimonial[] = [
  {
    quote:
      "Mishu is the rare founder who can debate product strategy at ten and pair-program on the fix at eleven. Our diligence team called his codebase the cleanest they had ever seen.",
    name: "Sarah Kim",
    title: "Partner, Horizon Ventures",
  },
  {
    quote:
      "He rebuilt our payments core while we were doubling traffic every quarter — and somehow made the system simpler, not more complex.",
    name: "Daniel Reyes",
    title: "VP Engineering, Vertex Systems",
  },
  {
    quote:
      "Mishu mentored me from junior developer to team lead in two years. He teaches you to think in systems — and to always, always ship.",
    name: "Nusrat Jahan",
    title: "Engineering Lead, Cloudline",
  },
];
