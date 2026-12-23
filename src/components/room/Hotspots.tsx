import { Html } from "@react-three/drei";
import { Mode, useRoom } from "./kit";

/** Pulsing dots on things you can use. Labels show on hover (always on touch screens). */
const spots: { to: Mode; label: string; at: [number, number, number] }[] = [
  { to: "bed", label: "Lie down 😴", at: [-2.6, -0.12, 1.5] },
  { to: "bench", label: "Bench press 🏋️", at: [-2.75, 0.0, -2.7] },
  { to: "closet", label: "Open wardrobe 👕", at: [3.35, 0.55, -1.55] },
  { to: "leave", label: "Leave →", at: [1.3, 0.35, 3.85] },
];

export function Hotspots() {
  const { mode, setMode } = useRoom();
  if (mode !== "look") return null;
  return (
    <>
      {spots.map((s) => (
        <Html key={s.to} position={s.at} center zIndexRange={[15, 0]}>
          <button onClick={() => setMode(s.to)} className="hotspot group" aria-label={s.label}>
            <span className="hotspot-dot" />
            <span className="hotspot-label">{s.label}</span>
          </button>
        </Html>
      ))}
    </>
  );
}
