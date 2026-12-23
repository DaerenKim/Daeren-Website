import { createContext, MutableRefObject, ReactNode, useContext, useMemo, useRef } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/* ------------------------------------------------------------------
   Palette: warm evening, charcoal furniture, light oak floor
------------------------------------------------------------------- */
export const C = {
  wall: "#efe9e2",
  floor: "#d9c3a3",
  plank: "#c9b08d",
  oak: "#b98e62",
  black: "#1c1d21",
  char: "#2b2d33",
  steel: "#26272c",
  plate: "#1f2024",
  chrome: "#c9ccd2",
  bedding: "#4a4d55",
  pillow: "#585b63",
  rug: "#cfcac3",
  mat: "#24252a",
  rim: "#f97316",
  ball: "#d9692a",
  plant: "#4f7d48",
  pot: "#e6e2dc",
  led: "#ffb867",
  ledHot: "#ffd39a",
};

/* Landing mode: the centre screen is the way into the portfolio. */

/* ------------------------------------------------------------------
   Primitives
------------------------------------------------------------------- */
export type MeshProps = Omit<JSX.IntrinsicElements["mesh"], "args">;

export const Box = ({
  args,
  color,
  rough = 0.7,
  metal = 0,
  ...p
}: { args: [number, number, number]; color: string; rough?: number; metal?: number } & MeshProps) => (
  <mesh castShadow receiveShadow {...p}>
    <boxGeometry args={args} />
    <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
  </mesh>
);

export const RBox = ({
  args,
  color,
  r = 0.03,
  rough = 0.8,
  ...p
}: { args: [number, number, number]; color: string; r?: number; rough?: number } & MeshProps) => (
  <RoundedBox args={args} radius={r} smoothness={3} castShadow receiveShadow {...(p as object)}>
    <meshStandardMaterial color={color} roughness={rough} />
  </RoundedBox>
);

export const Cyl = ({
  r,
  h,
  color,
  metal = 0,
  seg = 32,
  ...p
}: { r: number; h: number; color: string; metal?: number; seg?: number } & MeshProps) => (
  <mesh castShadow receiveShadow {...p}>
    <cylinderGeometry args={[r, r, h, seg]} />
    <meshStandardMaterial color={color} roughness={0.45} metalness={metal} />
  </mesh>
);

/** Soft light wash painted onto a wall. */
export const Glow = ({
  map,
  size,
  opacity = 0.55,
  ...p
}: { map: THREE.Texture; size: [number, number]; opacity?: number } & MeshProps) => (
  <mesh {...p}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
  </mesh>
);

export const Strip = ({ args, ...p }: { args: [number, number, number] } & MeshProps) => (
  <mesh {...p}>
    <boxGeometry args={args} />
    <meshBasicMaterial color={C.ledHot} toneMapped={false} />
  </mesh>
);

export const Plant = ({ scale = 1, ...p }: { scale?: number } & JSX.IntrinsicElements["group"]) => {
  const leaves = useMemo(
    () => Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * Math.PI * 2, t: 0.45 + (i % 3) * 0.2, l: 0.3 + (i % 4) * 0.06 })),
    []
  );
  return (
    <group scale={scale} {...p}>
      <Cyl r={0.13} h={0.26} color={C.pot} position={[0, 0.13, 0]} />
      {leaves.map((l, i) => (
        <mesh
          key={i}
          castShadow
          position={[Math.cos(l.a) * 0.08, 0.26 + l.l / 2, Math.sin(l.a) * 0.08]}
          rotation={[Math.sin(l.a) * l.t, 0, -Math.cos(l.a) * l.t]}
        >
          <capsuleGeometry args={[0.04, l.l, 4, 8]} />
          <meshStandardMaterial color={C.plant} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const Books = ({ n = 5, ...p }: { n?: number } & JSX.IntrinsicElements["group"]) => {
  const cols = ["#1c1d21", "#e8e4de", "#3a3c42", "#c9c3b9", "#262729", "#8b8f98"];
  let x = 0;
  return (
    <group {...p}>
      {Array.from({ length: n }, (_, i) => {
        const w = 0.035 + (i % 3) * 0.01;
        const h = 0.2 + ((i * 7) % 4) * 0.025;
        const el = <Box key={i} args={[w, h, 0.15]} color={cols[i % cols.length]} position={[x + w / 2, h / 2, 0]} />;
        x += w + 0.004;
        return el;
      })}
    </group>
  );
};


/* ------------------------------------------------------------------
   Room state shared by every piece
------------------------------------------------------------------- */
export type Mode = "look" | "desk" | "enter" | "bed" | "shoot" | "closet" | "dress" | "bench" | "leave";
export type Outcome = "make" | "short" | "long";
export type Shot = { id: number; outcome: Outcome } | null;
/** one bench rep: ok = the bar goes up, otherwise it stalls and the spotter helps */
export type Lift = { id: number; ok: boolean } | null;
/** index into each clothing list in Dress.tsx */
export type Outfit = { top: number; bottom: number; shoes: number; acc: number };

export type RoomState = {
  mode: Mode;
  setMode: (m: Mode) => void;
  /** centre monitor, so the camera knows where to fly */
  screen: MutableRefObject<THREE.Mesh | null>;
  /** 0..1, set when the ball drops through, the net wiggles it back to 0 */
  netKick: MutableRefObject<number>;
  shot: Shot;
  onShotDone: (made: boolean) => void;
  kg: number;
  lift: Lift;
  onLiftDone: () => void;
  outfit: Outfit;
};

export const RoomCtx = createContext<RoomState>({
  mode: "look",
  setMode: () => {},
  screen: { current: null },
  netKick: { current: 0 },
  shot: null,
  onShotDone: () => {},
  kg: 60,
  lift: null,
  onLiftDone: () => {},
  outfit: { top: 0, bottom: 0, shoes: 0, acc: 0 },
});
export const useRoom = () => useContext(RoomCtx);

/** Lifts whatever you hover, a small bit of life. */
export function Hover({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const on = useRef(false);
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, on.current ? 0.05 : 0, 8, dt);
  });
  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        on.current = true;
      }}
      onPointerOut={() => {
        on.current = false;
      }}
    >
      {children}
    </group>
  );
}

/** Clickable in look mode: switches the room into `to`. */
export function Hit({ to, children }: { to: Mode; children: ReactNode }) {
  const { mode, setMode } = useRoom();
  const live = mode === "look";
  return (
    <group
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!live) return;
        e.stopPropagation();
        setMode(to);
      }}
      onPointerOver={() => live && (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {children}
    </group>
  );
}
