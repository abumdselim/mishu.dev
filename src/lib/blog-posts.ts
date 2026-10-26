/* ==================================================================
   BLOG POSTS
   ------------------------------------------------------------------
   Write new posts here. Each post is fully structured — the article
   page renders the blocks in order. Supported block types:
   "p" (paragraph) · "h2" (section heading) · "quote" (pull quote)
   "list" (bullet list)
   ================================================================== */

export type PostBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readTime: string;
  tag: string;
  pattern: "stripes" | "dots" | "rings" | "checker" | "grid" | "bars" | "hatch";
  blocks: PostBlock[];
};

export const posts: Post[] = [
  {
    slug: "the-mvp-is-a-promise",
    title: "The MVP Is a Promise, Not a Product",
    excerpt:
      "Why the first version you ship is really a commitment about what you will build next — and how to choose it well.",
    date: "Sep 2025",
    isoDate: "2025-09-14",
    readTime: "6 min",
    tag: "Entrepreneurship",
    pattern: "dots",
    blocks: [
      {
        type: "p",
        text: "Every founder eventually learns that MVP does not stand for what the acronym says. The minimum viable product is not the smallest product you can ship — it is the smallest promise you can keep. Those sound identical on a whiteboard. In production, they could not be more different, and the difference is where most early products quietly die.",
      },
      {
        type: "p",
        text: "When we launched LoopCart, the checkout product that eventually got acquired, our first version had exactly one flow: a mobile wallet payment and a cash-on-delivery toggle. No analytics, no admin panel, no merchant dashboard — merchants tracked orders in WhatsApp. By every framework I had read, we had shipped too little. But the flow we did ship worked flawlessly for the exact customer we named, and that completeness — narrow but absolute — was the promise.",
      },
      {
        type: "h2",
        text: "The promise your users actually read",
      },
      {
        type: "p",
        text: "Users do not experience your roadmap. They experience what exists today, and they extrapolate. A product with ten half-finished features whispers: this team starts things. A product with two finished ones declares: this team finishes things. The extrapolation matters more than the feature list, because trust — not functionality — is the actual currency of an early product.",
      },
      {
        type: "quote",
        text: "The MVP is not the smallest product you can ship. It is the smallest promise you can keep completely.",
      },
      {
        type: "p",
        text: "This reframing changes what you cut. With a promise mindset, you do not ask “can we ship without this?” — you ask “does the promise still hold without this?” At Intactic, the automation engine shipped without a single dashboard in month one; customers triggered runs through the API. The promise was reliable automation, not self-service configuration. The dashboard came later, funded by customers who had already bet on us.",
      },
      {
        type: "h2",
        text: "Three questions before you scope",
      },
      {
        type: "list",
        items: [
          "Who, specifically, is the promise for? “Small businesses” is a market; “operations leads at 20–50 person logistics companies” is a promise.",
          "What must be absolutely true on day one for that person to change their behavior? That list is the MVP.",
          "What will you visibly not do — and can you say so out loud, on the landing page, without flinching?",
        ],
      },
      {
        type: "p",
        text: "The third question is the one founders skip, and it is the most clarifying. Scoping is not just choosing what to build; it is choosing what to be honest about ignoring. Teams that cannot state their non-goals have not scoped — they have just deferred the decision and shipped the whole backlog at sixty percent quality instead.",
      },
      {
        type: "p",
        text: "So treat your first release like a contract, not a demo. Small scope, ironclad execution, explicit boundaries. The market forgives a product that does little. It rarely forgives one that breaks its word.",
      },
    ],
  },
  {
    slug: "boring-architecture-exciting-products",
    title: "Boring Architecture, Exciting Products",
    excerpt:
      "In praise of Postgres, cron jobs and monoliths: how deliberately dull infrastructure bought us three years of speed.",
    date: "Jun 2025",
    isoDate: "2025-06-02",
    readTime: "8 min",
    tag: "Engineering",
    pattern: "stripes",
    blocks: [
      {
        type: "p",
        text: "There is a particular kind of resume-driven architecture that looks impressive in a design doc and costs you a year of your life. We nearly built it at Intactic — event-sourced services, a streaming backbone, polyglot persistence, the full conference-talk starter pack. Instead, we shipped a monolith on Postgres with a cron scheduler, and that decision is quietly the reason we reached $1.2M ARR with a twelve-person team.",
      },
      {
        type: "h2",
        text: "The real cost of interesting infrastructure",
      },
      {
        type: "p",
        text: "Novel infrastructure does not just cost setup time — it costs every future hire six weeks of context, every incident an unfamiliar failure mode, and every feature a negotiation with distributed-systems physics. Boring infrastructure, by contrast, has a property that never shows up in benchmarks: when something breaks at 2 a.m., someone on your team already knows how to fix it, because the whole internet already has.",
      },
      {
        type: "quote",
        text: "Pick the dull choice every time the dull choice is sufficient — and spend the saved novelty budget on the product, where novelty is actually felt.",
      },
      {
        type: "p",
        text: "Our entire automation engine — the thing 300 companies run their operations on — is a Postgres table of jobs, a worker pool, and a scheduler that fires every five seconds. Engineers who join us are productive in days, not months. When we hit a tenfold traffic spike from a viral customer, Postgres did not blink; we resized an instance and went back to building.",
      },
      {
        type: "h2",
        text: "Where boring ends",
      },
      {
        type: "p",
        text: "Boring is not an excuse for negligence. The discipline is in knowing which axis deserves the excitement. We are deeply un-boring about three things: the automation DSL our customers write, the correctness of our billing ledger, and the latency of our dashboard. Those are the surfaces users touch, where technical novelty translates directly into product delight. Nobody has ever chosen our platform because of our message queue.",
      },
      {
        type: "list",
        items: [
          "Default to the monolith until a team boundary makes the network boundary obvious — not the other way around.",
          "Postgres queues, cron, and materialized views cover far more scale than conference talks suggest.",
          "Reserve your innovation tokens for the layer that is your product, and spend them shamelessly there.",
        ],
      },
      {
        type: "p",
        text: "The uncomfortable truth is that infrastructure choices are mostly about what kind of failure you prefer. Exciting architecture fails in novel, ungoogleable ways. Boring architecture fails in boring, well-documented ones — at a scale you will likely never reach. I know which 2 a.m. page I want, and it is the one with a Stack Overflow answer from 2016.",
      },
    ],
  },
  {
    slug: "leading-engineers-without-losing-them",
    title: "Leading Engineers Without Losing Them",
    excerpt:
      "Lessons from growing a 12-person team while keeping shipping velocity — and the humans — fully intact.",
    date: "Feb 2025",
    isoDate: "2025-02-10",
    readTime: "5 min",
    tag: "Leadership",
    pattern: "rings",
    blocks: [
      {
        type: "p",
        text: "The first team member I ever managed quit after seven months, and the exit interview taught me more than any management book since. She was not leaving for more money or a better product — she was leaving because I had quietly redefined her job from “engineer” to “ticket resolver” without ever saying so out loud. Titles stay the same while jobs drift. Nobody notices until the resignation letter.",
      },
      {
        type: "h2",
        text: "Growth is a contract, renewed weekly",
      },
      {
        type: "p",
        text: "Since then I have run engineering at three companies, and the pattern that keeps people is embarrassingly simple: the work they do this quarter must visibly connect to the engineer they are becoming. Not a career ladder in HR’s sense — an honest, specific sentence per person about what this stretch of projects is building toward. I write it down. I revisit it in every one-on-one. When the work stops serving the sentence, we renegotiate the work or the sentence, out loud.",
      },
      {
        type: "quote",
        text: "People do not leave companies. They leave the gap between the job they were promised and the job they are doing.",
      },
      {
        type: "p",
        text: "The second lesson is that velocity and care are not opposites — but they do not coexist by accident. Our team ships constantly and our retention is perfect for two years running, and the bridge between those facts is a pile of small, unglamorous rituals: no meeting without an owner and an outcome, code review treated as teaching rather than gatekeeping, and a standing rule that anyone can pull the andon cord on a bad decision without a committee hearing.",
      },
      {
        type: "h2",
        text: "What I stopped doing",
      },
      {
        type: "list",
        items: [
          "Solving the hard problem myself. Every time I do, I send a quiet signal about who gets the interesting work.",
          "Praising heroes of the firefight. I praise the engineer whose feature needed no firefight at all.",
          "Deferring hard conversations to performance season. Feedback ages like milk, not wine.",
        ],
      },
      {
        type: "p",
        text: "Leading engineers is mostly the discipline of remembering what it felt like to be one: to want the hard problem, the trust, and the credit. Keep those three flowing and the resignation letters — mostly — stay unwritten.",
      },
    ],
  },
  {
    slug: "designing-with-constraints",
    title: "Designing with Constraints: The Black and White Portfolio",
    excerpt:
      "A field note on building a monochrome design system — why removing color made every other decision sharper.",
    date: "Dec 2024",
    isoDate: "2024-12-18",
    readTime: "7 min",
    tag: "Design",
    pattern: "checker",
    blocks: [
      {
        type: "p",
        text: "When I redesigned this portfolio, the first decision was not a typeface or a layout — it was the removal of color entirely. Black, white, and the grays between them. What started as a stylistic constraint turned out to be the most rigorous design review I have ever put my own work through, because without hue to carry the weight, every other decision got louder.",
      },
      {
        type: "h2",
        text: "Color was hiding my laziness",
      },
      {
        type: "p",
        text: "It is embarrassingly easy to make an interface feel “designed” with a good palette. A tasteful accent can rescue weak hierarchy; a gradient can distract from misaligned spacing. Strip the color away and those sins surface immediately. Hierarchy has to come from size, weight, spacing and position — the actual bones of typography. My spacing errors became unmissable. My weak contrast, obvious. The constraint did not limit the design; it audited it.",
      },
      {
        type: "quote",
        text: "Constraints do not shrink the design space. They illuminate the part of it you were too comfortable to explore.",
      },
      {
        type: "p",
        text: "Monochrome also forces honesty about emphasis. With one accent color, you can make five things “important.” With only ink and paper, you must rank everything — one thing can be loudest, and it must earn that. On the homepage, the largest element is the work itself; the second is the evidence behind it. Everything else steps back in a strict order that a color scheme would have let me fake.",
      },
      {
        type: "h2",
        text: "The rules that emerged",
      },
      {
        type: "list",
        items: [
          "Texture instead of color: patterns — dots, stripes, rings — distinguish surfaces without introducing hue.",
          "Motion instead of decoration: hover states invert, reveals are earned, and nothing moves without information.",
          "One accent, used twice: the pulsing availability dot and nothing else. Scarcity is what makes it visible.",
        ],
      },
      {
        type: "p",
        text: "I still design colorful products for work — restraint is a portfolio discipline, not a life sentence. But every interface I touch now gets the same audit: if it only works in color, it does not work. The grayscale test costs an hour and buys a spine.",
      },
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): { next?: Post; prev?: Post } {
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    next: i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined,
    prev: i > 0 ? posts[i - 1] : undefined,
  };
}
