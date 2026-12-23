import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal, SectionHead, useSpotlight } from "@/components/motion";

const peeks = ["⚽", "🏀", "🏸", "🏃", "✈️", "🗺️", "🇰🇷"];

/** Main-page teaser: personal stuff lives on its own page, only for the curious. */
const OffTheClock = () => {
  const spot = useSpotlight(3);
  return (
    <section id="interests" className="section">
      <div className="shell">
        <SectionHead index="06" title="Off the Clock" />

        <Reveal>
          <Link
            to="/life"
            {...spot}
            className="spotlight tilt group relative block overflow-hidden rounded-2xl border bg-card p-8 md:p-14 hover:border-foreground/25"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-5">
                  Beyond the résumé
                </p>
                <p className="text-2xl md:text-4xl font-medium tracking-tight leading-snug">
                  Want to know me beyond the work? Sports, travels and the places still on my
                  list.
                </p>
              </div>
              <span className="pill pill-solid self-start md:self-center shrink-0">
                Step inside
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>

            <div aria-hidden className="mt-12 flex gap-3 md:gap-5 text-3xl md:text-4xl">
              {peeks.map((e, i) => (
                <span
                  key={e}
                  className="transition-transform duration-500 group-hover:-translate-y-2"
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  {e}
                </span>
              ))}
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
};

export default OffTheClock;
