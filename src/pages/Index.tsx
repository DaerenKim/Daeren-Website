import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Testimonials from "@/components/Testimonials";
import OffTheClock from "@/components/OffTheClock";
import Contact from "@/components/Contact";
import Marquee from "@/components/Marquee";
import { ResumeProvider } from "@/components/Resume";
import Intro from "@/components/Intro";

const SEEN = "room-seen";

const tickerTop = [
  "AIA Singapore",
  "Shopee",
  "UST",
  "Microsoft Buildathon Champion",
  "NUS Datathon",
  "AgentForge",
  "WorldQuant Gold",
];

const tickerSkills = [
  "Python",
  "PyTorch",
  "LangGraph",
  "RAG",
  "PySpark",
  "SQL",
  "Docker",
  "Kubernetes",
  "MLOps",
  "CI/CD",
];

const Index = () => {
  const { hash } = useLocation();
  // The 3D room greets first-time arrivals; deep links (#section) and return trips skip it.
  const [intro, setIntro] = useState(() => {
    try {
      return !hash && !sessionStorage.getItem(SEEN);
    } catch {
      return !hash;
    }
  });
  const [run, setRun] = useState(0);
  const finishIntro = () => {
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      /* storage unavailable */
    }
    window.scrollTo(0, 0);
    setRun((r) => r + 1); // replay the hero entrance now that it's visible
    setIntro(false);
  };

  // Coming back from another page (e.g. /life → /#interests): jump to that section.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: "instant" as ScrollBehavior });
    }, 50);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <ResumeProvider>
    {intro && <Intro onDone={finishIntro} />}
    <div className="min-h-screen bg-background">
      <Navigation />
      <main key={run}>
        <Hero />

        <div className="border-y font-display text-3xl md:text-5xl">
          <Marquee items={tickerTop} speed={45} />
        </div>

        <About />
        <Experience />

        <div className="border-y bg-foreground text-background font-display text-2xl md:text-4xl">
          <Marquee items={tickerSkills} reverse speed={38} />
        </div>

        <Projects />
        <Skills />
        <Testimonials />
        <OffTheClock />
        <Contact />
      </main>

      <footer className="border-t">
        <div className="shell flex flex-col sm:flex-row items-center justify-between gap-4 py-8 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Daeren Kim. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIntro(true)}
              className="font-mono text-xs uppercase tracking-[0.2em] hover:text-foreground transition-colors"
            >
              Back to the room ⌂
            </button>
            <a href="#top" className="font-mono text-xs uppercase tracking-[0.2em] hover:text-foreground transition-colors">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
    </ResumeProvider>
  );
};

export default Index;
