import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { Reveal, SplitText, useTheme } from "@/components/motion";
import { InterestCards, TravelMap } from "@/components/Interests";


const Life = () => {
  const { dark, toggle } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Off the Clock · Daeren Kim";
    return () => {
      document.title = "Daeren Kim";
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="shell flex items-center justify-between gap-4 py-4">
          <Link to="/#interests" className="pill pill-ghost group">
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to main
          </Link>
          <button
            onClick={toggle}
            className="icon-btn"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="shell py-16 md:py-24">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-5">
            <span className="text-primary">(06)</span> — Off the Clock
          </p>
        </Reveal>
        <h1 className="font-display text-5xl sm:text-6xl md:text-8xl">
          <SplitText text="Off the Clock" />
          <span className="text-primary">.</span>
        </h1>
        <Reveal delay={150}>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
            If you'd like to know me beyond the work, here's what I get up to and where I've been
            (and where I'm headed next).
          </p>
        </Reveal>

        <div className="mt-14 space-y-16 md:space-y-24">
          <InterestCards />
          <TravelMap />
        </div>
      </main>

      <footer className="border-t">
        <div className="shell flex items-center justify-between py-8 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Daeren Kim</p>
          <Link to="/#interests" className="font-mono text-xs uppercase tracking-[0.2em] hover:text-foreground">
            ← Back to main
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Life;
