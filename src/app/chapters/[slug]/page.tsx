import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CHAPTERS } from "@/lib/chapters";
import { ChapterView } from "@/components/blog/chapter-view";

/* /chapters/[slug] — inner pages for the homepage library strip
   (Case Studies, Research, Learn With Me, Findings, Opinions). Static
   export: every chapter is baked at build time; posts come from the
   blog content and are filtered by chapter tag client-side so Telegram
   edits show without a rebuild. */
export function generateStaticParams() {
  return Object.keys(CHAPTERS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = CHAPTERS[slug];
  if (!meta) return {};
  return {
    title: `${meta.label} | Mishu`,
    description: meta.description,
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!CHAPTERS[slug]) notFound();
  return <ChapterView slug={slug} />;
}
