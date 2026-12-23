import { Component, lazy, ReactNode, Suspense, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DreamRoom = lazy(() => import("@/components/DreamRoom"));

/** If WebGL or the 3D bundle fails, skip straight to the portfolio. */
class Fallback extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Loading = () => (
  <div className="absolute inset-0 grid place-items-center bg-[#1b1a18] text-[#efe9e2]">
    <div className="text-center">
      <p className="font-display text-4xl md:text-6xl">
        Daeren Kim<span className="text-primary">.</span>
      </p>
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-[#efe9e2]/60 intro-blink">
        Opening the door…
      </p>
    </div>
  </div>
);

/** Full-screen 3D room shown on arrival; the monitor (or door) leads into the site. */
const Intro = ({ onDone }: { onDone: () => void }) => {
  const [leaving, setLeaving] = useState(false);

  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onDone, 650);
  };

  // Lock the page underneath while the room is up.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[90] transition-opacity duration-[650ms]",
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      )}
      aria-label="3D room. Click the monitor to enter the portfolio."
    >
      <Fallback onError={onDone}>
        <Suspense fallback={<Loading />}>
          <DreamRoom onEnter={leave} />
        </Suspense>
      </Fallback>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-5 md:p-8">
        <span className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#111] font-display text-sm shadow">
          DK
        </span>
        <button
          onClick={leave}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-[#111] shadow backdrop-blur transition hover:bg-white"
        >
          Skip to portfolio <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/45 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] text-white backdrop-blur">
        Drag to look around · click the monitor to enter
      </p>
    </div>
  );
};

export default Intro;
