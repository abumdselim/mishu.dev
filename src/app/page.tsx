import { Navbar } from "@/components/portfolio/navbar";
import { BackToTop } from "@/components/portfolio/back-to-top";
import { SideRail } from "@/components/portfolio/side-rail";
import { Hero } from "@/components/portfolio/hero";
import { Marquee } from "@/components/portfolio/marquee";
import { Ventures } from "@/components/portfolio/ventures";
import { Vision } from "@/components/portfolio/vision";
import { Worklog } from "@/components/portfolio/worklog";
import { Skills } from "@/components/portfolio/skills";
import { Chapters } from "@/components/portfolio/chapters";
import { Collaborate } from "@/components/portfolio/collaborate";
import { Contact } from "@/components/portfolio/contact";
import { Footer } from "@/components/portfolio/footer";

/* Homepage order (founder's IA): hero → working-now → vision → work log
   → stack → chapters strip → collaborate → contact → footer. Few words
   per section; the detail lives on the inner pages. */
export default function Home() {
  return (
    <div id="top" className="flex min-h-svh flex-col">
      <Navbar />
      <BackToTop />
      <SideRail />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <Ventures />
        <Vision />
        <Worklog />
        <Skills />
        <Chapters />
        <Collaborate />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
