import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import ProjectGrid from "@/components/projects/ProjectGrid";
import Extracurriculars from "@/components/sections/Extracurriculars";
import Skills from "@/components/sections/Skills";
import Manufacturing from "@/components/sections/Manufacturing";
import CalculatorShowcase from "@/components/sections/CalculatorShowcase";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/layout/Footer";
import CadReadout from "@/components/ui/CadReadout";

// Everything manufacturing sits in one section right under the hero, so a recruiter
// skimming for it finds it first; design work and the rest follow
export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Manufacturing showcase={<CalculatorShowcase />} />
      <ProjectGrid />
      <Experience />
      <Skills />
      <Education />
      <About />
      <Extracurriculars />
      <Contact />
      <Footer />
      <CadReadout />
    </main>
  );
}
