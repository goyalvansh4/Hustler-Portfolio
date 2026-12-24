import { lazySection } from "@/lib/lazy-section";
import { Navbar } from "@/components/portfolio/Navbar";
import { Hero } from "@/components/portfolio/Hero";
import { Chatbot } from "@/components/portfolio/Chatbot";

const Experience = lazySection("experience", () => import("@/components/portfolio/Experience"));
const Projects = lazySection("projects", () => import("@/components/portfolio/Projects"));
const Skills = lazySection("skills", () => import("@/components/portfolio/Skills"));
const Activity = lazySection("activity", () => import("@/components/portfolio/Activity"));
const ForYou = lazySection("for-you", () => import("@/components/portfolio/ForYou"));
const Contact = lazySection("contact", () => import("@/components/portfolio/Contact"));

export const Page = () => (
  <>
    <Navbar />
    <main>
      <Hero />
      <Experience />
      <Projects />
      <Skills />
      <Activity />
      <ForYou />
      <Contact />
    </main>
    <Chatbot />
  </>
);
