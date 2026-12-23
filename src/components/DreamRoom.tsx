import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { ChevronLeft, ChevronRight, Pause, Play, SkipForward } from "lucide-react";
import { C, Lift, Mode, Outcome, Outfit, RoomCtx, RoomState, Shot } from "./room/kit";
import { useTextures } from "./room/textures";
import { Bedroom, Door, Enclosure, Gym, Hoop, Shell, Workspace } from "./room/pieces";
import { Wardrobe } from "./room/Wardrobe";
import { Ball, HIGH_SCORE } from "./room/Ball";
import { Bench } from "./room/Bench";
import { ACCS, BOTTOMS, Mannequin, SHOES, TOPS, softScore } from "./room/Dress";
import { CameraRig, EYE, START } from "./room/CameraRig";
import { Hotspots } from "./room/Hotspots";
import { Lullaby, TRACKS } from "./room/music";
import { cn } from "@/lib/utils";

const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

function Scene({ onEntered }: { onEntered: () => void }) {
  const t = useTextures();
  return (
    <>
      <hemisphereLight args={["#fff1dd", "#bfa88a", 0.7]} />
      <ambientLight intensity={0.18} color="#ffe6c7" />
      <directionalLight
        position={[6, 9, 6]}
        intensity={1.05}
        color="#ffe9cf"
        castShadow
        shadow-mapSize={touch ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-1, 3, -1]} intensity={0.8} distance={7} color={C.led} />
      <group position={[0, -0.9, 0]}>
        <Shell t={t} />
        <Gym t={t} />
        <Bench />
        <Bedroom t={t} />
        <Workspace t={t} />
        <Hoop />
        <Enclosure t={t} />
        <Wardrobe t={t} />
        <Mannequin t={t} />
        <Door t={t} />
      </group>
      <Ball t={t} />
      <Hotspots />
      <CameraRig onEntered={onEntered} />
    </>
  );
}

/* ------------------------------------------------------------------
   Timing meter: a marker sweeps the bar; stop it inside the green.
   Used for both the jump shot and the bench press.
------------------------------------------------------------------- */
function Meter({
  green,
  speed = 1,
  busy,
  label,
  onStop,
}: {
  green: [number, number];
  speed?: number;
  busy: boolean;
  label: string;
  onStop: (pos: number) => void;
}) {
  const marker = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const frozen = useRef(false);
  const sp = useRef(speed);
  sp.current = speed;

  useEffect(() => {
    frozen.current = busy;
  }, [busy]);

  useEffect(() => {
    let raf = 0;
    let phase = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!frozen.current) {
        phase += dt * 2.6 * sp.current;
        // slow at the ends, quick through the middle
        pos.current = (Math.sin(phase - Math.PI / 2) + 1) / 2;
        if (marker.current) marker.current.style.left = `${pos.current * 100}%`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stop = useCallback(() => {
    if (frozen.current) return;
    frozen.current = true;
    onStop(pos.current);
  }, [onStop]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [stop]);

  const [a, b] = green;
  return (
    <div className="w-[min(420px,86vw)]">
      <div className="relative h-4 overflow-hidden rounded-full bg-gradient-to-r from-red-400/80 via-amber-300/80 to-red-400/80 ring-1 ring-white/40">
        <div
          className="absolute inset-y-0 bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)] transition-all duration-300"
          style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%` }}
        />
        <div
          ref={marker}
          className="absolute -top-1 -bottom-1 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(0,0,0,0.5)]"
        />
      </div>
      <button
        onClick={stop}
        disabled={busy}
        className="mt-3 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#111] shadow-xl transition active:scale-[0.98] disabled:opacity-60"
      >
        {busy ? "…" : touch ? `Tap to ${label}` : `${label[0].toUpperCase()}${label.slice(1)} (or press Space)`}
      </button>
    </div>
  );
}

const SHOTS = 20;
const SHOT_GREEN: [number, number] = [0.42, 0.58];
const makes = ["Swish! 🔥", "Splash! 💦", "Cash 💰", "Steph would be proud 🎯", "Nothing but net 🏀"];

const WEIGHTS = [60, 80, 100, 120, 140, 160];
const BENCH_WIDTH = [0.3, 0.22, 0.16, 0.11, 0.07, 0.045];
const BENCH_SPEED = [1, 1.1, 1.2, 1.32, 1.45, 1.6];
const goodReps = ["Clean rep 💪", "Light weight, baby 😤", "Smooth 🔥", "Easy money 💰"];
const greenAt = (w: number): [number, number] => {
  const c = w / 2 + Math.random() * (1 - w);
  return [c - w / 2, c + w / 2];
};

const fitVerdict = (s: number) =>
  s >= 92 ? "Certified soft boy ✨" : s >= 84 ? "Café-hopping ready ☕" : s >= 74 ? "Clean, add something cosy 🧶" : "The gym bro is showing 😅";

const pill =
  "pointer-events-auto rounded-full bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#111] shadow-xl backdrop-blur transition hover:bg-white active:scale-[0.98]";
const tag = "rounded-full bg-black/50 px-4 py-1.5 text-xs text-white backdrop-blur";

/** Full-screen first-person room. The centre screen (or the door) leads into the portfolio. */
const DreamRoom = ({ onEnter }: { onEnter?: () => void }) => {
  const screen = useRef<THREE.Mesh | null>(null);
  const netKick = useRef(0);
  const [mode, setModeRaw] = useState<Mode>("look");
  const [say, setSay] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // hoops
  const [shot, setShot] = useState<Shot>(null);
  const [score, setScore] = useState({ made: 0, taken: 0 });
  const lastOutcome = useRef<Outcome>("make");

  // bench
  const [wi, setWi] = useState(0);
  const [green, setGreen] = useState<[number, number]>(() => greenAt(BENCH_WIDTH[0]));
  const [lift, setLift] = useState<Lift>(null);
  const [best, setBest] = useState(0);
  const lastLift = useRef(true);

  // dress up
  const [outfit, setOutfit] = useState<Outfit>({ top: 0, bottom: 1, shoes: 0, acc: 3 });
  const [rated, setRated] = useState(false);

  // bedtime music
  const music = useRef<Lullaby | null>(null);
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);

  const setMode = useCallback(
    (m: Mode) => {
      setModeRaw(m);
      document.body.style.cursor = "";
      setSay(null);
      setBusy(false);
      if (m === "leave") onEnter?.();
    },
    [onEnter]
  );

  // music on when lying down, off when you get up
  useEffect(() => {
    if (mode === "bed") {
      music.current ??= new Lullaby();
      music.current.play(music.current.track);
      setTrack(music.current.track);
      setPlaying(true);
    } else if (music.current?.playing) {
      music.current.stop();
      setPlaying(false);
    }
  }, [mode]);
  useEffect(() => () => music.current?.dispose(), []);

  /* ---- hoops ---- */
  const onShotDone = useCallback((made: boolean) => {
    setScore((s) => ({ made: s.made + (made ? 1 : 0), taken: s.taken + 1 }));
    const o = lastOutcome.current;
    setSay(made ? makes[Math.floor(Math.random() * makes.length)] : o === "short" ? "Short… front rim 😬" : "Too long, off the glass 🧱");
    setTimeout(() => setBusy(false), 1500);
  }, []);
  const shoot = useCallback((p: number) => {
    const o: Outcome = p < SHOT_GREEN[0] ? "short" : p > SHOT_GREEN[1] ? "long" : "make";
    lastOutcome.current = o;
    setBusy(true);
    setSay(null);
    setShot((s) => ({ id: (s?.id ?? 0) + 1, outcome: o }));
  }, []);
  const gameOver = score.taken >= SHOTS;

  /* ---- bench ---- */
  const press = useCallback(
    (p: number) => {
      const ok = p >= green[0] && p <= green[1];
      lastLift.current = ok;
      setBusy(true);
      setSay(null);
      setLift((l) => ({ id: (l?.id ?? 0) + 1, ok }));
    },
    [green]
  );
  const onLiftDone = useCallback(() => {
    const ok = lastLift.current;
    if (ok) setBest((b) => Math.max(b, WEIGHTS[wi]));
    setSay(ok ? goodReps[Math.floor(Math.random() * goodReps.length)] : "Failed rep… spotter saved you 🫠");
    setGreen(greenAt(BENCH_WIDTH[wi]));
    setBusy(false);
  }, [wi]);
  const pickWeight = (i: number) => {
    setWi(i);
    setGreen(greenAt(BENCH_WIDTH[i]));
    setSay(null);
  };

  /* ---- dress up ---- */
  const cycle = (k: keyof Outfit, n: number, d: number) => {
    setRated(false);
    setOutfit((o) => ({ ...o, [k]: (o[k] + d + n) % n }));
  };
  const shuffle = () => {
    setRated(false);
    const r = (n: number) => Math.floor(Math.random() * n);
    setOutfit({ top: r(TOPS.length), bottom: r(BOTTOMS.length), shoes: r(SHOES.length), acc: r(ACCS.length) });
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || mode === "look" || mode === "enter") return;
      setMode(mode === "dress" ? "closet" : "look");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [mode, setMode]);

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  const ctx = useMemo<RoomState>(
    () => ({ mode, setMode, screen, netKick, shot, onShotDone, kg: WEIGHTS[wi], lift, onLiftDone, outfit }),
    [mode, setMode, shot, onShotDone, wi, lift, onLiftDone, outfit]
  );

  const back = (label: string, to: Mode = "look") => (
    <button onClick={() => setMode(to)} className={pill}>
      {label}
    </button>
  );
  const sayLine = (fallback: string) => (
    <p
      key={say ?? fallback}
      className={cn("quote-in rounded-full px-4 py-1.5 text-sm font-semibold backdrop-blur", say ? "bg-white text-[#111]" : "bg-black/45 text-white")}
    >
      {say ?? fallback}
    </p>
  );

  const pickers: { k: keyof Outfit; label: string; list: { name: string }[] }[] = [
    { k: "top", label: "Top", list: TOPS },
    { k: "bottom", label: "Bottoms", list: BOTTOMS },
    { k: "shoes", label: "Shoes", list: SHOES },
    { k: "acc", label: "Extra", list: ACCS },
  ];
  const fit = softScore(outfit);

  return (
    <div className="relative h-full w-full select-none bg-[#1b1a18] touch-none">
      <Canvas
        shadows
        dpr={touch ? [1, 1.5] : [1, 2]}
        camera={{ position: START.toArray(), fov: 72, near: 0.02 }}
        gl={{ antialias: !touch, powerPreference: "high-performance" }}
      >
        <RoomCtx.Provider value={ctx}>
          <Scene onEntered={() => onEnter?.()} />
        </RoomCtx.Provider>
        {/* orbiting a pivot 5cm in front of the eye = turning your head */}
        <OrbitControls
          makeDefault
          target={EYE.toArray()}
          enablePan={false}
          enableZoom={false}
          rotateSpeed={touch ? -0.5 : -0.35}
          minPolarAngle={0.35}
          maxPolarAngle={2.6}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>

      {/* dress-up picker: right side on wide screens, bottom sheet on phones */}
      {mode === "dress" && (
        <div className="absolute inset-x-3 bottom-3 pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-1/2 sm:w-[320px] sm:-translate-y-1/2">
          <div className="rounded-3xl bg-white/90 p-3 text-[#111] shadow-2xl backdrop-blur sm:p-4">
            <p className="hidden px-1 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500 sm:block">Dress me up</p>
            <div className="space-y-1.5">
              {pickers.map(({ k, label, list }) => (
                <div key={k} className="flex items-center gap-1 rounded-2xl bg-neutral-100 p-1">
                  <button
                    aria-label={`Previous ${label}`}
                    onClick={() => cycle(k, list.length, -1)}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-white shadow-sm active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="min-w-0 flex-1 text-center leading-tight">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-500">{label}</p>
                    <p className="truncate text-[13px] font-semibold">{list[outfit[k]].name}</p>
                  </div>
                  <button
                    aria-label={`Next ${label}`}
                    onClick={() => cycle(k, list.length, 1)}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-white shadow-sm active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            {rated && (
              <div className="quote-in mt-2.5 rounded-2xl bg-[#111] px-3 py-2.5 text-white">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase tracking-[0.15em] text-white/60">Soft boy meter</span>
                  <span className="font-semibold">{fit}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-gradient-to-r from-pink-300 to-violet-300 transition-all duration-700" style={{ width: `${fit}%` }} />
                </div>
                <p className="mt-1.5 text-sm font-semibold">{fitVerdict(fit)}</p>
              </div>
            )}
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              <button onClick={() => setMode("closet")} className="rounded-full bg-neutral-100 py-2 text-xs font-semibold active:scale-95">
                ← Back
              </button>
              <button onClick={shuffle} className="rounded-full bg-neutral-100 py-2 text-xs font-semibold active:scale-95">
                🎲 Shuffle
              </button>
              <button onClick={() => setRated(true)} className="rounded-full bg-[#111] py-2 text-xs font-semibold text-white active:scale-95">
                Rate fit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* per-mode controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {mode === "look" && (
          <p className="rounded-full bg-black/45 px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-white backdrop-blur sm:text-[11px]">
            {touch ? "Drag to look · tap the dots" : "Drag to look around · click things to interact"}
          </p>
        )}
        {mode === "desk" && back("← Stand up")}

        {mode === "bed" && (
          <div className="pointer-events-auto flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-black/55 py-1.5 pl-4 pr-1.5 text-white backdrop-blur">
              <span className={cn("text-sm", playing && "animate-pulse")}>♪</span>
              <span className="max-w-[46vw] truncate text-sm">{TRACKS[track].name}</span>
              <button
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => {
                  const m = music.current;
                  if (!m) return;
                  if (playing) m.stop();
                  else m.play(track);
                  setPlaying(!playing);
                }}
                className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                aria-label="Next song"
                onClick={() => {
                  const m = music.current;
                  if (!m) return;
                  m.next();
                  setTrack(m.track);
                  setPlaying(true);
                }}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="rounded-full bg-black/45 px-4 py-2 text-sm text-white backdrop-blur">So comfy… 😴 drag to look around</p>
            {back("Get up")}
          </div>
        )}

        {mode === "closet" && (
          <div className="pointer-events-auto flex gap-2">
            {back("Close wardrobe")}
            <button
              onClick={() => setMode("dress")}
              className="rounded-full bg-[#111] px-5 py-2.5 text-sm font-semibold text-white shadow-xl transition active:scale-[0.98]"
            >
              Dress up 👔
            </button>
          </div>
        )}

        {mode === "shoot" && (
          <div className="pointer-events-auto flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-full bg-black/55 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.15em] text-white backdrop-blur">
                {score.made}/{score.taken} · {SHOTS - score.taken} left
              </span>
              <span className={tag}>Daeren's best: {HIGH_SCORE}</span>
              {back("Done")}
            </div>
            {gameOver ? (
              <div className="quote-in flex flex-col items-center gap-2 rounded-3xl bg-white px-6 py-4 text-center text-[#111] shadow-2xl">
                <p className="text-2xl font-bold">
                  {score.made}/{SHOTS}
                </p>
                <p className="text-sm">
                  {score.made > 19
                    ? "You beat me! A perfect 20 🐐"
                    : score.made === 19
                      ? "Tied with me. Respect 🤝"
                      : score.made >= 15
                        ? "So close, I'm still the champ 😎"
                        : "My 19/20 is safe… for now 😏"}
                </p>
                <button
                  onClick={() => {
                    setScore({ made: 0, taken: 0 });
                    setSay(null);
                  }}
                  className="rounded-full bg-[#111] px-5 py-2 text-sm font-semibold text-white"
                >
                  Play again
                </button>
              </div>
            ) : (
              <>
                {sayLine(score.taken ? "Stop the marker in the green" : `20 shots. Can you beat ${HIGH_SCORE}?`)}
                <Meter green={SHOT_GREEN} busy={busy} label="shoot" onStop={shoot} />
              </>
            )}
          </div>
        )}

        {mode === "bench" && (
          <div className="pointer-events-auto flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {WEIGHTS.map((w, i) => (
                <button
                  key={w}
                  disabled={busy}
                  onClick={() => pickWeight(i)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur transition disabled:opacity-60",
                    i === wi ? "bg-white text-[#111] shadow-lg" : "bg-black/45 text-white hover:bg-black/60"
                  )}
                >
                  {w}kg
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className={tag}>Heavier = smaller green</span>
              {best > 0 && <span className={tag}>Your best: {best}kg</span>}
              {back("Rack it")}
            </div>
            {sayLine("Hit the green to press it up")}
            <Meter green={green} speed={BENCH_SPEED[wi]} busy={busy} label="lift" onStop={press} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DreamRoom;
