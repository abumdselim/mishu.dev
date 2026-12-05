import type { Metadata } from "next";
import { Navbar } from "@/components/portfolio/navbar";
import { BackToTop } from "@/components/portfolio/back-to-top";
import { Writing } from "@/components/portfolio/writing";
import { Footer } from "@/components/portfolio/footer";

/* /blog — the blog index. On the homepage the journal is now the one-line
   chapters strip; the full list lives here. */
export const metadata: Metadata = {
  title: "Blog | Mishu",
  description:
    "Essays, engineering notes and field notes — shipped lessons and opinions from building Intactic and the ventures around it.",
};

export default function BlogIndexPage() {
  return (
    <div id="top" className="flex min-h-svh flex-col">
      <Navbar />
      <BackToTop />
      <main className="flex-1">
        <Writing />
      </main>
      <Footer />
    </div>
  );
}
