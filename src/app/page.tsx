import { Navbar } from "@/components/portfolio/navbar";
import { ScrollProgress } from "@/components/portfolio/scroll-progress";
import { SideRail } from "@/components/portfolio/side-rail";
import { Hero } from "@/components/portfolio/hero";
import { Marquee } from "@/components/portfolio/marquee";
import { About } from "@/components/portfolio/about";
import { Experience } from "@/components/portfolio/experience";
import { Ventures } from "@/components/portfolio/ventures";
import { Work } from "@/components/portfolio/work";
import { Skills } from "@/components/portfolio/skills";
import { Testimonials } from "@/components/portfolio/testimonials";
import { Writing } from "@/components/portfolio/writing";
import { Contact } from "@/components/portfolio/contact";
import { Footer } from "@/components/portfolio/footer";

export default function Home() {
  return (
    <div id="top" className="flex min-h-svh flex-col">
      <ScrollProgress />
      <Navbar />
      <SideRail />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <About />
        <Experience />
        <Ventures />
        <Work />
        <Skills />
        <Testimonials />
        <Writing />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
