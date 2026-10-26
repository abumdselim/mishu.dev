import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/portfolio-data";
import { Navbar } from "@/components/portfolio/navbar";
import { ScrollProgress } from "@/components/portfolio/scroll-progress";
import { Footer } from "@/components/portfolio/footer";
import { Reveal } from "@/components/portfolio/reveal";
import { Corners } from "@/components/portfolio/corners";
import { TechIcon, techIconTitle } from "@/components/icons/tech-icon";
import { BrandMark, markForSlug } from "@/components/icons/brand-marks";

const patternClass: Record<string, string> = {
  stripes: "pattern-stripes",
  dots: "pattern-dots",
  rings: "pattern-rings",
  checker: "pattern-checker",
  grid: "pattern-grid",
  bars: "pattern-bars",
  hatch: "pattern-hatch",
};

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — ${project.kind} | Mishu`,
    description: project.tagline,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === slug);
  const next = projects[(i + 1) % projects.length];

  const metaRows = [
    { label: "Year", value: project.year },
    { label: "Role", value: project.role },
    { label: "Timeline", value: project.timeline },
    { label: "Status", value: project.status },
  ];

  const chapters = [
    { label: "Overview", body: <p className="text-[17px] leading-[1.85] text-foreground/90">{project.overview}</p> },
    {
      label: "The challenge",
      body: <p className="text-[17px] leading-[1.85] text-foreground/90">{project.challenge}</p>,
    },
    {
      label: "Approach",
      body: (
        <ul className="flex flex-col gap-4">
          {project.approach.map((a) => (
            <li key={a} className="flex items-start gap-4 text-[16px] leading-[1.8] text-foreground/90">
              <span aria-hidden="true" className="mt-[0.7em] h-px w-6 shrink-0 bg-foreground/50" />
              {a}
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: "The outcome",
      body: <p className="text-[17px] leading-[1.85] text-foreground/90">{project.outcome}</p>,
    },
  ];

  return (
    <div className="flex min-h-svh flex-col">
      <ScrollProgress />
      <Navbar />

      <main className="flex-1 pt-16">
        {/* Dossier header */}
        <section className="mx-auto w-full max-w-6xl px-5 pb-14 pt-14 md:px-8 md:pt-20">
          <Reveal y={16}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/#work"
                className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">
                  ←
                </span>
                Project index
              </Link>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                File {project.index} / 06
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="mt-10 font-display text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.98] tracking-[-0.03em]">
              {project.title}
              <span className="text-outline">.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {project.tagline}
            </p>
          </Reveal>
        </section>

        {/* Pattern plate with bespoke mark */}
        <section className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <Reveal>
            <div className="relative">
              <Corners />
              <div
                className={
                  "relative flex h-64 items-center justify-center border border-border md:h-80 " +
                  patternClass[project.pattern]
                }
                aria-hidden="true"
              >
                <span className="grid size-24 place-items-center rounded-xl border border-foreground/15 bg-background/80 backdrop-blur-sm md:size-28">
                  <BrandMark id={markForSlug(project.slug)} size={52} />
                </span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Meta plate */}
        <section className="mx-auto w-full max-w-6xl px-5 pt-14 md:px-8">
          <Reveal>
            <div className="relative border border-border">
              <div className="grid grid-cols-2 lg:grid-cols-5">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="border-b border-border p-5 last:border-b-0 odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                      {row.label}
                    </p>
                    <p className="mt-2 font-mono text-[13px] leading-snug text-foreground/90">
                      {row.value}
                    </p>
                  </div>
                ))}
                <div className="col-span-2 border-t-0 p-5 lg:col-span-1 lg:border-r-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                    Stack
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    {project.stack.map((s) => (
                      <span
                        key={s}
                        title={techIconTitle(s)}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <TechIcon slug={s} size={17} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Chapters */}
        <section className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <div className="flex flex-col gap-16 md:gap-20">
            {chapters.map((chapter, ci) => (
              <Reveal key={chapter.label} delay={ci * 0.03}>
                <div className="grid gap-6 border-t border-border pt-8 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                      {String(ci + 1).padStart(2, "0")} — {chapter.label}
                    </p>
                  </div>
                  <div className="max-w-2xl md:col-span-8">{chapter.body}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Metrics */}
        <section className="border-y border-border bg-muted/40">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-px bg-border sm:grid-cols-3">
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col items-center gap-2 bg-background px-6 py-12">
                <span className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
                  {m.value}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Next project */}
        <section className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <Link
              href={next.href}
              className="group grid items-center gap-8 border border-border p-8 transition-colors duration-500 hover:border-foreground md:grid-cols-12 md:p-12"
            >
              <div className="grid size-20 place-items-center rounded-lg border border-border transition-colors duration-500 group-hover:border-foreground md:col-span-2">
                <BrandMark id={markForSlug(next.slug)} size={36} />
              </div>
              <div className="md:col-span-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                  Next file — {next.index}
                </p>
                <p className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                  {next.title}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{next.kind}</p>
              </div>
              <div className="flex md:col-span-3 md:justify-end">
                <span className="grid size-14 place-items-center rounded-full border border-border transition-all duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                  <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </div>
            </Link>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
