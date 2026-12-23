import { createContext, MutableRefObject, ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";

/* ------------------------------------------------------------------
   Palette: warm evening, charcoal furniture, light oak floor
------------------------------------------------------------------- */
const C = {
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
type EnterState = {
  screen: MutableRefObject<THREE.Mesh | null>;
  onScreen?: () => void;
  flying: boolean;
};
const EnterCtx = createContext<EnterState>({ screen: { current: null }, flying: false });

/* ------------------------------------------------------------------
   Canvas textures
------------------------------------------------------------------- */
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** One continuous mountain wallpaper, sliced across the three screens. */
function drawMountains(g: CanvasRenderingContext2D, slice: number) {
  const W = 512;
  const H = 300;
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1e2a6b");
  sky.addColorStop(0.55, "#4f6fd0");
  sky.addColorStop(1, "#9fb6ef");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const layers = [
    { base: 0.62, amp: 70, col: "#6f86c9", f: 0.006 },
    { base: 0.72, amp: 55, col: "#3e4f98", f: 0.01 },
    { base: 0.84, amp: 35, col: "#1e2758", f: 0.018 },
  ];
  for (const L of layers) {
    g.fillStyle = L.col;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) {
      const gx = x + slice * W;
      const y =
        H * L.base -
        Math.abs(Math.sin(gx * L.f)) * L.amp -
        Math.abs(Math.sin(gx * L.f * 2.7 + 1)) * L.amp * 0.35;
      g.lineTo(x, y);
    }
    g.lineTo(W, H);
    g.fill();
  }
  // snow caps on the back layer
  g.fillStyle = "rgba(255,255,255,0.55)";
  for (let x = 0; x <= W; x += 4) {
    const gx = x + slice * W;
    const y = H * 0.62 - Math.abs(Math.sin(gx * 0.006)) * 70 - Math.abs(Math.sin(gx * 0.0162 + 1)) * 24;
    if (y < H * 0.4) g.fillRect(x, y, 4, 6);
  }
}

function useTextures() {
  return useMemo(() => {
    const screens = [0, 1, 2].map((s) => canvasTex(512, 300, (g) => drawMountains(g, s)));

    const glowV = canvasTex(8, 128, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, "rgba(255,184,103,0.95)");
      gr.addColorStop(1, "rgba(255,184,103,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 8, 128);
    });
    const glowR = canvasTex(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,184,103,0.85)");
      gr.addColorStop(1, "rgba(255,184,103,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });

    const posterText = canvasTex(256, 352, (g) => {
      g.fillStyle = "#1b1c20";
      g.fillRect(0, 0, 256, 352);
      g.fillStyle = "#f2f2f2";
      g.font = "bold 38px Inter, Arial, sans-serif";
      ["DISCIPLINE", "BUILDS", "FREEDOM"].forEach((w, i) => g.fillText(w, 24, 130 + i * 52));
    });
    const posterHoop = canvasTex(256, 352, (g) => {
      g.fillStyle = "#1b1c20";
      g.fillRect(0, 0, 256, 352);
      g.strokeStyle = "#e9e9e9";
      g.fillStyle = "#e9e9e9";
      g.lineWidth = 9;
      g.lineCap = "round";
      // a player rising for a jump shot
      g.beginPath();
      g.arc(128, 120, 15, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(128, 138);
      g.lineTo(122, 215);
      g.moveTo(126, 150);
      g.lineTo(150, 112);
      g.lineTo(158, 78);
      g.moveTo(126, 150);
      g.lineTo(104, 120);
      g.lineTo(140, 86);
      g.moveTo(122, 215);
      g.lineTo(108, 262);
      g.lineTo(96, 300);
      g.moveTo(122, 215);
      g.lineTo(140, 255);
      g.lineTo(132, 292);
      g.stroke();
      g.beginPath();
      g.arc(160, 66, 13, 0, Math.PI * 2);
      g.fillStyle = "#e7783a";
      g.fill();
    });
    const posterPeak = canvasTex(256, 352, (g) => {
      g.fillStyle = "#1b1c20";
      g.fillRect(0, 0, 256, 352);
      const sk = g.createLinearGradient(0, 60, 0, 300);
      sk.addColorStop(0, "#2a3550");
      sk.addColorStop(1, "#6d7fa6");
      g.fillStyle = sk;
      g.fillRect(24, 40, 208, 272);
      g.fillStyle = "#c7cfdf";
      g.beginPath();
      g.moveTo(24, 260);
      g.lineTo(90, 170);
      g.lineTo(120, 200);
      g.lineTo(160, 120);
      g.lineTo(232, 240);
      g.lineTo(232, 312);
      g.lineTo(24, 312);
      g.fill();
      g.fillStyle = "#3b4563";
      g.beginPath();
      g.moveTo(24, 290);
      g.lineTo(110, 225);
      g.lineTo(170, 270);
      g.lineTo(232, 250);
      g.lineTo(232, 312);
      g.lineTo(24, 312);
      g.fill();
    });

    const stripe = canvasTex(64, 64, (g) => {
      g.fillStyle = "#f4f1ea";
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#7f9cc4";
      for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 6);
    });
    stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping;
    stripe.repeat.set(1, 3);
    const knit = canvasTex(64, 64, (g) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, 64, 64);
      g.strokeStyle = "rgba(0,0,0,0.12)";
      g.lineWidth = 3;
      for (let x = 4; x < 64; x += 12) {
        g.beginPath();
        for (let y = 0; y <= 64; y += 8) g.lineTo(x + (y % 16 ? 3 : -3), y);
        g.stroke();
      }
    });
    knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
    knit.repeat.set(3, 4);

    const exit = canvasTex(128, 40, (g) => {
      g.fillStyle = "#1fbf62";
      g.fillRect(0, 0, 128, 40);
      g.fillStyle = "#ffffff";
      g.font = "bold 26px Inter, Arial, sans-serif";
      g.textAlign = "center";
      g.fillText("EXIT  →", 64, 29);
    });

    return { screens, glowV, glowR, stripe, knit, exit, posters: [posterText, posterHoop, posterPeak] };
  }, []);
}

type Tex = ReturnType<typeof useTextures>;

/* ------------------------------------------------------------------
   Primitives
------------------------------------------------------------------- */
type MeshProps = Omit<JSX.IntrinsicElements["mesh"], "args">;

const Box = ({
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

const RBox = ({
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

const Cyl = ({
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
const Glow = ({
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

const Strip = ({ args, ...p }: { args: [number, number, number] } & MeshProps) => (
  <mesh {...p}>
    <boxGeometry args={args} />
    <meshBasicMaterial color={C.ledHot} toneMapped={false} />
  </mesh>
);

const Plant = ({ scale = 1, ...p }: { scale?: number } & JSX.IntrinsicElements["group"]) => {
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

const Books = ({ n = 5, ...p }: { n?: number } & JSX.IntrinsicElements["group"]) => {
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

/** Lifts whatever you hover, a small bit of life. */
function Hover({ children }: { children: ReactNode }) {
  const { onScreen } = useContext(EnterCtx);
  const ref = useRef<THREE.Group>(null);
  const on = useRef(false);
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, on.current ? 0.06 : 0, 8, dt);
  });
  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        on.current = true;
        if (!onScreen) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        on.current = false;
        document.body.style.cursor = "";
      }}
    >
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------
   Room shell
------------------------------------------------------------------- */
function Shell({ t }: { t: Tex }) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color={C.floor} roughness={0.6} />
      </mesh>
      {Array.from({ length: 31 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.002, -3.875 + i * 0.25]}>
          <planeGeometry args={[8, 0.006]} />
          <meshBasicMaterial color={C.plank} />
        </mesh>
      ))}
      <Box args={[8.2, 3.4, 0.2]} color={C.wall} position={[0, 1.7, -4.1]} />
      <Box args={[0.2, 3.4, 8]} color={C.wall} position={[-4.1, 1.7, 0]} />
      <Box args={[8, 0.1, 0.03]} color="#e2dbd2" position={[0, 0.05, -3.99]} />
      <Box args={[0.03, 0.1, 8]} color="#e2dbd2" position={[-3.99, 0.05, 0]} />
      {/* cove LED along the top of both walls */}
      <Strip args={[8, 0.025, 0.02]} position={[0, 3.36, -3.985]} />
      <Strip args={[0.02, 0.025, 8]} position={[-3.985, 3.36, 0]} />
      <Glow map={t.glowV} size={[8, 1.1]} position={[0, 2.85, -3.995]} opacity={0.5} />
      <Glow map={t.glowV} size={[8, 1.1]} position={[-3.995, 2.85, 0]} rotation-y={Math.PI / 2} opacity={0.5} />
    </group>
  );
}

/* ------------------------------------------------------------------
   Gym corner: back-left
------------------------------------------------------------------- */
function Gym({ t }: { t: Tex }) {
  const cx = -2.75;
  const cz = -3.15;
  const w = 1.25;
  const d = 1.05;
  const H = 2.35;
  const posts: [number, number][] = [
    [cx - w / 2, cz - d / 2],
    [cx + w / 2, cz - d / 2],
    [cx - w / 2, cz + d / 2],
    [cx + w / 2, cz + d / 2],
  ];
  return (
    <group>
      <Box args={[2.55, 0.03, 3.75]} color={C.mat} rough={0.95} position={[-2.72, 0.015, -2.12]} />

      {/* mirror wall with LED edge */}
      <mesh position={[-3.985, 1.4, -2.15]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[3.1, 2.5]} />
        <meshStandardMaterial color="#dfe4ea" metalness={0.25} roughness={0.12} />
      </mesh>
      <Strip args={[0.02, 2.5, 0.02]} position={[-3.975, 1.4, -0.58]} />
      <Glow map={t.glowR} size={[1.2, 3]} position={[-3.99, 1.4, -0.4]} rotation-y={Math.PI / 2} opacity={0.45} />

      <Hover>
        {posts.map(([x, z], i) => (
          <group key={i}>
            <Box args={[0.075, H, 0.075]} color={C.steel} rough={0.5} position={[x, H / 2 + 0.03, z]} />
            {Array.from({ length: 14 }, (_, k) => (
              <mesh key={k} position={[x, 0.5 + k * 0.12, z + (z > cz ? 0.039 : -0.039)]}>
                <circleGeometry args={[0.011, 8]} />
                <meshBasicMaterial color="#5a5c62" />
              </mesh>
            ))}
          </group>
        ))}
        {[0.06, H].map((y) => (
          <group key={y}>
            <Box args={[w + 0.075, 0.075, 0.075]} color={C.steel} position={[cx, y, cz - d / 2]} />
            <Box args={[w + 0.075, 0.075, 0.075]} color={C.steel} position={[cx, y, cz + d / 2]} />
            <Box args={[0.075, 0.075, d]} color={C.steel} position={[cx - w / 2, y, cz]} />
            <Box args={[0.075, 0.075, d]} color={C.steel} position={[cx + w / 2, y, cz]} />
          </group>
        ))}
        {/* pull-up bar */}
        <Cyl r={0.018} h={w + 0.3} color={C.chrome} metal={0.9} position={[cx, H - 0.08, cz + d / 2 + 0.12]} rotation-z={Math.PI / 2} />
        {/* barbell racked across the front posts */}
        <group position={[cx, 1.42, cz + d / 2 + 0.06]}>
          <Cyl r={0.016} h={2.2} color={C.chrome} metal={0.9} rotation-z={Math.PI / 2} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Cyl r={0.225} h={0.05} color={C.plate} position={[s * 0.78, 0, 0]} rotation-z={Math.PI / 2} />
              <Cyl r={0.225} h={0.05} color={C.plate} position={[s * 0.84, 0, 0]} rotation-z={Math.PI / 2} />
              <Cyl r={0.16} h={0.04} color={C.plate} position={[s * 0.9, 0, 0]} rotation-z={Math.PI / 2} />
              <Cyl r={0.03} h={0.04} color={C.chrome} metal={0.9} position={[s * 0.95, 0, 0]} rotation-z={Math.PI / 2} />
            </group>
          ))}
        </group>
        {/* plate storage pegs on the back posts */}
        {[-1, 1].map((s) => (
          <group key={s} position={[cx + (s * (w / 2 + 0.06)), 0.45, cz - d / 2 + 0.05]}>
            <Cyl r={0.225} h={0.05} color={C.plate} rotation-z={Math.PI / 2} />
            <Cyl r={0.225} h={0.05} color={C.plate} position={[s * 0.055, 0, 0]} rotation-z={Math.PI / 2} />
          </group>
        ))}
        {/* adjustable bench inside the rack */}
        <group position={[cx, 0, cz + 0.05]}>
          <Box args={[0.06, 0.38, 0.06]} color={C.steel} position={[0, 0.19, -0.3]} />
          <Box args={[0.06, 0.38, 0.06]} color={C.steel} position={[0, 0.19, 0.3]} />
          <Box args={[0.45, 0.05, 0.06]} color={C.steel} position={[0, 0.03, -0.35]} />
          <Box args={[0.45, 0.05, 0.06]} color={C.steel} position={[0, 0.03, 0.35]} />
          <RBox args={[0.3, 0.08, 1.05]} color={C.black} r={0.025} position={[0, 0.42, 0]} />
        </group>
      </Hover>

      {/* dumbbell rack along the mirror */}
      <Hover>
        <group position={[-3.6, 0, -1.45]}>
          {[-0.75, 0.75].map((z) => (
            <group key={z}>
              <Box args={[0.05, 0.75, 0.05]} color={C.steel} position={[0, 0.38, z]} />
              <Box args={[0.45, 0.05, 0.05]} color={C.steel} position={[0, 0.03, z]} />
            </group>
          ))}
          <Box args={[0.36, 0.04, 1.6]} color={C.steel} position={[0, 0.45, 0]} rotation-z={0.25} />
          <Box args={[0.36, 0.04, 1.6]} color={C.steel} position={[0, 0.72, 0]} rotation-z={0.25} />
          {[0.5, 0.77].map((y, row) =>
            [-0.6, -0.3, 0, 0.3, 0.6].map((z, i) => {
              const r = 0.06 + i * 0.008 + row * 0.01;
              return (
                <group key={`${row}-${i}`} position={[0.01, y + r * 0.6, z]} rotation-z={0.25}>
                  <Cyl r={0.013} h={0.3} color={C.chrome} metal={0.9} rotation-z={Math.PI / 2} />
                  {[-1, 1].map((s) => (
                    <mesh key={s} position={[s * 0.12, 0, 0]} rotation-z={Math.PI / 2} castShadow>
                      <cylinderGeometry args={[r, r, 0.07, 6]} />
                      <meshStandardMaterial color={C.plate} roughness={0.6} />
                    </mesh>
                  ))}
                </group>
              );
            })
          )}
        </group>
      </Hover>

      {/* kettlebells */}
      {[0, 1].map((i) => (
        <group key={i} position={[-3.1 + i * 0.28, 0, -0.55]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <sphereGeometry args={[0.12 - i * 0.015, 24, 24]} />
            <meshStandardMaterial color={C.plate} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <torusGeometry args={[0.06, 0.014, 8, 20, Math.PI]} />
            <meshStandardMaterial color={C.plate} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------
   Bed: left wall, front
------------------------------------------------------------------- */
function Bedroom({ t }: { t: Tex }) {
  const zc = 1.5;
  return (
    <group>
      {/* LED wash behind the headboard */}
      <Glow map={t.glowR} size={[3.2, 2]} position={[-3.99, 0.95, zc]} rotation-y={Math.PI / 2} opacity={0.6} />
      <Hover>
        {/* headboard */}
        <RBox args={[0.12, 1.1, 2.15]} color={C.char} r={0.04} position={[-3.9, 0.62, zc]} />
        {[-0.72, 0, 0.72].map((o) => (
          <RBox key={o} args={[0.05, 0.95, 0.68]} color="#34363d" r={0.03} position={[-3.83, 0.65, zc + o]} />
        ))}
        {/* frame + mattress + duvet */}
        <Box args={[2.2, 0.3, 2.1]} color={C.black} position={[-2.75, 0.15, zc]} />
        <RBox args={[2.1, 0.22, 1.95]} color="#e9e6e1" r={0.05} position={[-2.75, 0.41, zc]} />
        <RBox args={[1.55, 0.1, 2.08]} color={C.bedding} r={0.05} position={[-2.38, 0.53, zc]} />
        <RBox args={[0.32, 0.12, 2.04]} color="#41444b" r={0.05} position={[-3.0, 0.56, zc]} />
        {[-0.48, 0.48].map((o) => (
          <RBox key={o} args={[0.4, 0.16, 0.82]} color={C.pillow} r={0.07} position={[-3.5, 0.6, zc + o]} rotation-z={0.25} />
        ))}
      </Hover>

      {/* nightstands with lamps */}
      {[zc - 1.38, zc + 1.38].map((z, i) => (
        <group key={z} position={[-3.72, 0, z]}>
          <Box args={[0.5, 0.5, 0.5]} color={C.black} position={[0, 0.25, 0]} />
          <Box args={[0.005, 0.012, 0.3]} color="#55575d" position={[0.253, 0.3, 0]} />
          <Cyl r={0.06} h={0.02} color="#3a3b40" position={[0, 0.51, 0.05]} />
          <mesh position={[0, 0.7, 0.05]}>
            <cylinderGeometry args={[0.035, 0.035, 0.36, 16]} />
            <meshBasicMaterial color={C.ledHot} toneMapped={false} />
          </mesh>
          <pointLight position={[0.2, 0.8, 0.05]} intensity={0.9} distance={2.2} color={C.led} />
          {i === 0 && <Plant scale={0.6} position={[0.05, 0.5, -0.14]} />}
        </group>
      ))}

      {/* posters above the bed */}
      {t.posters.map((map, i) => (
        <group key={i} position={[-3.975, 2.0, zc - 0.78 + i * 0.78]}>
          <Box args={[0.03, 0.82, 0.62]} color={C.black} />
          <mesh position={[0.017, 0, 0]} rotation-y={Math.PI / 2}>
            <planeGeometry args={[0.55, 0.75]} />
            <meshStandardMaterial map={map} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* air-con unit */}
      <group position={[-3.88, 2.95, zc + 1.6]}>
        <RBox args={[0.24, 0.28, 0.95]} color="#f6f5f2" r={0.04} rough={0.4} />
        <Box args={[0.02, 0.03, 0.85]} color="#d6d4cf" position={[0.12, -0.1, 0]} />
      </group>

      {/* tall shelving unit in the front corner */}
      <Hover>
        <group position={[-3.72, 0, 3.55]}>
          {[-0.33, 0.33].map((z) =>
            [-0.18, 0.18].map((x) => <Box key={`${z}${x}`} args={[0.03, 2.3, 0.03]} color={C.black} position={[x, 1.15, z]} />)
          )}
          {[0.08, 0.6, 1.12, 1.64, 2.16].map((y) => (
            <group key={y}>
              <Box args={[0.4, 0.03, 0.7]} color={C.black} position={[0, y, 0]} />
              <Strip args={[0.02, 0.01, 0.62]} position={[0.14, y - 0.02, 0]} />
            </group>
          ))}
          <Books n={6} position={[0, 0.095, -0.28]} rotation-y={Math.PI / 2} />
          <mesh position={[0, 0.76, 0.12]} castShadow>
            <sphereGeometry args={[0.12, 32, 32]} />
            <meshStandardMaterial color={C.ball} roughness={0.75} />
          </mesh>
          <Books n={4} position={[0, 1.135, -0.2]} rotation-y={Math.PI / 2} />
          {/* little bear figure */}
          <group position={[0, 1.65, 0.12]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <capsuleGeometry args={[0.07, 0.06, 4, 12]} />
              <meshStandardMaterial color={C.black} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.25, 0]} castShadow>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial color={C.black} roughness={0.5} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0, 0.31, s * 0.055]}>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshStandardMaterial color={C.black} />
              </mesh>
            ))}
          </group>
          <Plant scale={0.7} position={[0, 2.17, 0]} />
        </group>
      </Hover>

      {/* rug between bed and desk */}
      <mesh rotation-x={-Math.PI / 2} position={[-0.5, 0.004, 1.2]} receiveShadow>
        <planeGeometry args={[1.8, 4.2]} />
        <meshStandardMaterial color={C.rug} roughness={1} />
      </mesh>
    </group>
  );
}

function Monitors({ t, dx }: { t: Tex; dx: number }) {
  const { screen, onScreen, flying } = useContext(EnterCtx);
  const glow = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = glow.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = 0.25 + Math.sin(clock.elapsedTime * 3) * 0.2;
  });
  return (
    <Hover>
      {[
        { x: dx - 0.98, r: 0.28, z: -3.66, s: 0 },
        { x: dx, r: 0, z: -3.78, s: 1 },
        { x: dx + 0.98, r: -0.28, z: -3.66, s: 2 },
      ].map((m) => {
        const main = m.s === 1 && !!onScreen;
        return (
          <group key={m.s} position={[m.x, 0, m.z]} rotation-y={m.r}>
            <Box args={[0.24, 0.015, 0.16]} color={C.black} position={[0, 0.782, 0]} />
            <Box args={[0.04, 0.35, 0.035]} color={C.black} position={[0, 0.95, -0.05]} />
            <RBox args={[0.98, 0.57, 0.035]} color={C.black} r={0.01} rough={0.4} position={[0, 1.2, 0]} />
            <mesh
              ref={m.s === 1 ? screen : undefined}
              position={[0, 1.2, 0.019]}
              onClick={
                main
                  ? (e) => {
                      e.stopPropagation();
                      onScreen?.();
                    }
                  : undefined
              }
              onPointerOver={main ? () => (document.body.style.cursor = "pointer") : undefined}
              onPointerOut={main ? () => (document.body.style.cursor = "") : undefined}
            >
              <planeGeometry args={[0.95, 0.54]} />
              <meshBasicMaterial map={t.screens[m.s]} toneMapped={false} />
            </mesh>
            {main && !flying && (
              <>
                {/* pulsing halo around the clickable screen */}
                <mesh ref={glow} position={[0, 1.2, 0.016]}>
                  <planeGeometry args={[1.12, 0.7]} />
                  <meshBasicMaterial color="#9cc2ff" transparent opacity={0.3} toneMapped={false} depthWrite={false} />
                </mesh>
                <Html position={[0, 1.2, 0.03]} center distanceFactor={7} zIndexRange={[20, 0]}>
                  <button
                    onClick={onScreen}
                    className="click-me whitespace-nowrap rounded-full bg-white text-[#111] px-4 py-2 text-sm font-semibold shadow-xl"
                  >
                    Click me 👆
                  </button>
                </Html>
              </>
            )}
          </group>
        );
      })}
      <pointLight position={[dx, 1.2, -3.2]} intensity={0.5} distance={2} color="#7d9cff" />
    </Hover>
  );
}

/** Flies the camera up to the centre screen, then calls onArrive. */
function CameraFly({ active, onArrive }: { active: boolean; onArrive?: () => void }) {
  const { camera, controls } = useThree();
  const { screen } = useContext(EnterCtx);
  const st = useRef<{ p: number; from: THREE.Vector3; fromT: THREE.Vector3; to: THREE.Vector3; at: THREE.Vector3; done: boolean } | null>(null);

  useEffect(() => {
    if (!active || !screen.current) return;
    const c = controls as unknown as OrbitControlsImpl | null;
    if (c) c.enabled = false;
    const at = new THREE.Vector3();
    screen.current.getWorldPosition(at);
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(screen.current.getWorldQuaternion(new THREE.Quaternion()));
    st.current = {
      p: 0,
      from: camera.position.clone(),
      fromT: c ? c.target.clone() : new THREE.Vector3(),
      to: at.clone().add(normal.multiplyScalar(0.62)),
      at,
      done: false,
    };
  }, [active, camera, controls, screen]);

  useFrame((_, dt) => {
    const s = st.current;
    if (!s || s.done) return;
    s.p = Math.min(1, s.p + dt / 1.5);
    const e = s.p < 0.5 ? 4 * s.p ** 3 : 1 - (-2 * s.p + 2) ** 3 / 2;
    camera.position.lerpVectors(s.from, s.to, e);
    camera.lookAt(new THREE.Vector3().lerpVectors(s.fromT, s.at, e));
    if (s.p >= 1) {
      s.done = true;
      onArrive?.();
    }
  });
  return null;
}

/* ------------------------------------------------------------------
   Desk: back wall
------------------------------------------------------------------- */
function Workspace({ t }: { t: Tex }) {
  const dx = 0.2;
  const W = 2.9;
  return (
    <group>
      {/* everything below is authored around dx = 0.2, then scaled up 1.2× from the back wall */}
      <group position={[0.95, 0, -4]} scale={1.2}>
      <group position={[-dx, 0, 4]}>
      {/* floating shelf with LED underglow */}
      <Glow map={t.glowV} size={[2.5, 0.9]} position={[dx, 1.72, -3.99]} rotation-z={Math.PI} opacity={0.5} />
      <Box args={[2.5, 0.05, 0.26]} color={C.black} position={[dx, 2.2, -3.86]} />
      <Strip args={[2.4, 0.01, 0.02]} position={[dx, 2.172, -3.75]} />
      <pointLight position={[dx, 2.0, -3.5]} intensity={0.5} distance={2.5} color={C.led} />
      <Books n={7} position={[dx - 0.75, 2.225, -3.86]} />
      <Books n={3} position={[dx + 0.25, 2.225, -3.86]} rotation-z={Math.PI / 2} />
      <mesh position={[dx + 0.9, 2.345, -3.86]} castShadow>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color={C.ball} roughness={0.75} />
      </mesh>
      {/* hanging pothos */}
      <group position={[dx - 1.05, 2.225, -3.86]}>
        <Cyl r={0.09} h={0.16} color={C.pot} position={[0, 0.08, 0]} />
        {Array.from({ length: 4 }, (_, v) =>
          Array.from({ length: 6 - v }, (_, k) => (
            <mesh key={`${v}-${k}`} position={[-0.08 + v * 0.05, 0.1 - k * 0.11, 0.06 + (k % 2) * 0.03]} castShadow>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color={k % 2 ? "#5c8f52" : C.plant} roughness={0.8} />
            </mesh>
          ))
        )}
      </group>

      <Hover>
        {/* oak top, black frame */}
        <Box args={[W, 0.05, 0.8]} color={C.oak} rough={0.55} position={[dx, 0.75, -3.58]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box args={[0.05, 0.72, 0.05]} color={C.black} position={[dx + s * (W / 2 - 0.05), 0.36, -3.25]} />
            <Box args={[0.05, 0.72, 0.05]} color={C.black} position={[dx + s * (W / 2 - 0.05), 0.36, -3.9]} />
            <Box args={[0.05, 0.05, 0.7]} color={C.black} position={[dx + s * (W / 2 - 0.05), 0.7, -3.58]} />
          </group>
        ))}
        <Box args={[W - 0.1, 0.05, 0.05]} color={C.black} position={[dx, 0.7, -3.9]} />
        {/* drawer unit */}
        <group position={[dx - 0.95, 0, -3.6]}>
          <Box args={[0.48, 0.6, 0.6]} color={C.black} position={[0, 0.32, 0]} />
          {[0.18, 0.38, 0.55].map((y) => (
            <Box key={y} args={[0.2, 0.012, 0.005]} color="#5a5c62" position={[0, y, 0.302]} />
          ))}
        </group>
        {/* PC tower with blue fans */}
        <group position={[dx + 1.08, 0, -3.55]}>
          <Box args={[0.24, 0.5, 0.5]} color={C.black} position={[0, 0.27, 0]} />
          {[0.15, 0.29, 0.43].map((y) => (
            <mesh key={y} position={[0, y, 0.252]}>
              <ringGeometry args={[0.035, 0.05, 24]} />
              <meshBasicMaterial color="#5aa2ff" toneMapped={false} />
            </mesh>
          ))}
        </group>
        {/* desk mat, keyboard, mouse */}
        <Box args={[1.2, 0.004, 0.42]} color="#2a2b30" position={[dx, 0.777, -3.36]} />
        <RBox args={[0.6, 0.025, 0.18]} color={C.black} r={0.008} position={[dx - 0.1, 0.792, -3.34]} />
        <RBox args={[0.07, 0.03, 0.11]} color={C.black} r={0.015} position={[dx + 0.38, 0.792, -3.34]} />
        {/* desk plant + photo frame */}
        <Plant scale={0.75} position={[dx - 1.25, 0.775, -3.8]} />
        <group position={[dx + 1.3, 0.775, -3.7]} rotation-y={-0.4}>
          <Box args={[0.16, 0.13, 0.02]} color={C.black} position={[0, 0.065, 0]} />
          <mesh position={[0, 0.065, 0.011]}>
            <planeGeometry args={[0.12, 0.09]} />
            <meshStandardMaterial color="#d8d2c8" />
          </mesh>
        </group>
      </Hover>

      {/* three monitors, wallpaper spanning all of them */}
      <Monitors t={t} dx={dx} />

      {/* mesh office chair */}
      <Hover>
        <group position={[dx + 0.62, 0, -2.6]} rotation-y={-1.0}>
          <Cyl r={0.035} h={0.4} color={C.chrome} metal={0.8} position={[0, 0.24, 0]} />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i * 2 * Math.PI) / 5;
            return (
              <group key={i}>
                <Box args={[0.32, 0.03, 0.04]} color={C.black} position={[Math.cos(a) * 0.16, 0.06, Math.sin(a) * 0.16]} rotation-y={-a} />
                <mesh position={[Math.cos(a) * 0.31, 0.03, Math.sin(a) * 0.31]}>
                  <sphereGeometry args={[0.03, 10, 10]} />
                  <meshStandardMaterial color={C.black} />
                </mesh>
              </group>
            );
          })}
          <RBox args={[0.52, 0.08, 0.5]} color={C.black} r={0.03} position={[0, 0.48, 0]} />
          <RBox args={[0.5, 0.72, 0.05]} color="#2c2e34" r={0.03} position={[0, 0.92, 0.27]} rotation-x={-0.12} />
          <RBox args={[0.3, 0.1, 0.06]} color={C.black} r={0.02} position={[0, 1.35, 0.32]} rotation-x={-0.12} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Box args={[0.03, 0.2, 0.03]} color={C.black} position={[s * 0.28, 0.6, 0.02]} />
              <RBox args={[0.07, 0.03, 0.26]} color={C.black} r={0.012} position={[s * 0.28, 0.71, 0]} />
            </group>
          ))}
        </group>
      </Hover>

      </group>
      </group>
      {/* tall plant in the back-right corner */}
      <Plant scale={1.4} position={[3.6, 0, -3.65]} />
    </group>
  );
}

/* ------------------------------------------------------------------
   Hoop: freestanding on the right side of the room, facing the bed.
   Built in local space: backboard at z = 0, court runs toward +z.
------------------------------------------------------------------- */
function Hoop() {
  const net = useMemo(() => new THREE.CylinderGeometry(0.22, 0.14, 0.38, 14, 3, true), []);
  return (
    <group position={[3.2, 0, 1.9]} rotation-y={-Math.PI / 2}>
      <Hover>
        {/* weighted base, pole and arm */}
        <RBox args={[0.75, 0.22, 0.6]} color={C.black} r={0.05} position={[0, 0.11, -0.5]} />
        <Cyl r={0.06} h={2.45} color={C.steel} position={[0, 1.4, -0.5]} />
        <Box args={[0.08, 0.08, 0.55]} color={C.steel} position={[0, 2.55, -0.25]} />
        <Box args={[0.06, 0.06, 0.6]} color={C.steel} position={[0, 2.3, -0.28]} rotation-x={0.75} />
        <RBox args={[1.3, 0.8, 0.04]} color="#fbfbfb" r={0.015} rough={0.3} position={[0, 2.55, 0]} />
        {[
          [1.3, 0.025, 0, 0.39, C.black],
          [1.3, 0.025, 0, -0.39, C.black],
          [0.025, 0.8, -0.64, 0, C.black],
          [0.025, 0.8, 0.64, 0, C.black],
          [0.46, 0.02, 0, 0.12, C.rim],
          [0.46, 0.02, 0, -0.17, C.rim],
          [0.02, 0.29, -0.22, -0.025, C.rim],
          [0.02, 0.29, 0.22, -0.025, C.rim],
        ].map(([w, h, ox, oy, col], i) => (
          <mesh key={i} position={[ox as number, 2.55 + (oy as number), 0.022]}>
            <planeGeometry args={[w as number, h as number]} />
            <meshBasicMaterial color={col as string} />
          </mesh>
        ))}
        <Box args={[0.06, 0.06, 0.2]} color={C.steel} position={[0, 2.28, 0.12]} />
        <mesh position={[0, 2.28, 0.42]} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.22, 0.016, 12, 40]} />
          <meshStandardMaterial color={C.rim} roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh geometry={net} position={[0, 2.09, 0.42]}>
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.85} />
        </mesh>
      </Hover>
      {/* ball + sneakers */}
      <mesh position={[-0.55, 0.12, 1.45]} castShadow>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color={C.ball} roughness={0.75} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0.85 + s * 0.1, 0, 1.1]} rotation-y={0.3}>
          <RBox args={[0.1, 0.08, 0.28]} color="#f4f4f4" r={0.03} position={[0, 0.045, 0]} />
          <RBox args={[0.1, 0.05, 0.14]} color="#2563eb" r={0.02} position={[0, 0.1, 0.06]} />
        </group>
      ))}
      {/* painted key + free-throw circle */}
      {[
        [0.03, 2.1, -0.6, 0.87],
        [0.03, 2.1, 0.6, 0.87],
        [1.23, 0.03, 0, 1.92],
      ].map(([w, d, x, z], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.004, z]}>
          <planeGeometry args={[w, d]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 1.92]}>
        <ringGeometry args={[0.585, 0.615, 48, 1, Math.PI, Math.PI]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Gentle parallax so the room drifts with the cursor. */
function Rig({ children, frozen = false }: { children: ReactNode; frozen?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!ref.current || frozen) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, state.pointer.x * 0.12 + Math.sin(t * 0.25) * 0.03, 3, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * 0.04, 3, dt);
  });
  return <group ref={ref}>{children}</group>;
}

/* ------------------------------------------------------------------
   Closing the box: right + front walls, ceiling with fan and downlights
------------------------------------------------------------------- */
function Enclosure({ t }: { t: Tex }) {
  const fan = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (fan.current) fan.current.rotation.y += dt * 1.6;
  });
  const wallMat = <meshStandardMaterial color={C.wall} roughness={0.9} />;
  return (
    <group>
      {/* right + front walls (no shadow casting, so the sun still gets in) */}
      <mesh position={[4.1, 1.7, 0]} receiveShadow>
        <boxGeometry args={[0.2, 3.4, 8.2]} />
        {wallMat}
      </mesh>
      <mesh position={[0, 1.7, 4.1]} receiveShadow>
        <boxGeometry args={[8.2, 3.4, 0.2]} />
        {wallMat}
      </mesh>
      <mesh position={[0, 3.45, 0]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[8.2, 8.2]} />
        <meshStandardMaterial color="#f3eee8" emissive="#8a7a66" emissiveIntensity={0.45} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <Box args={[0.03, 0.1, 8]} color="#e2dbd2" position={[3.99, 0.05, 0]} />
      <Box args={[8, 0.1, 0.03]} color="#e2dbd2" position={[0, 0.05, 3.99]} />
      {/* cove LED on the new walls */}
      <Strip args={[0.02, 0.025, 8]} position={[3.985, 3.36, 0]} />
      <Strip args={[8, 0.025, 0.02]} position={[0, 3.36, 3.985]} />
      <Glow map={t.glowV} size={[8, 1.1]} position={[3.995, 2.85, 0]} rotation-y={-Math.PI / 2} opacity={0.5} />
      <Glow map={t.glowV} size={[8, 1.1]} position={[0, 2.85, 3.995]} rotation-y={Math.PI} opacity={0.5} />

      {/* downlights */}
      {[
        [-2, -2],
        [2, -2],
        [-2, 2],
        [2, 2],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 3.44, z]}>
          <mesh rotation-x={Math.PI / 2}>
            <circleGeometry args={[0.09, 24]} />
            <meshBasicMaterial color="#fff3df" toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.001, 0]} rotation-x={Math.PI / 2}>
            <ringGeometry args={[0.09, 0.12, 24]} />
            <meshBasicMaterial color="#d9d3ca" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <pointLight position={[-1.5, 3.1, 0]} intensity={1.2} distance={6} color="#ffe4c2" />
      <pointLight position={[1.8, 3.1, -1]} intensity={1.2} distance={6} color="#ffe4c2" />

      {/* ceiling fan */}
      <group position={[0.2, 3.45, 0.4]}>
        <Cyl r={0.02} h={0.3} color={C.black} position={[0, -0.15, 0]} />
        <Cyl r={0.13} h={0.12} color={C.black} position={[0, -0.35, 0]} />
        <group ref={fan} position={[0, -0.36, 0]}>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation-y={(i * 2 * Math.PI) / 3}>
              <RBox args={[0.75, 0.015, 0.16]} color={C.black} r={0.007} position={[0.5, 0, 0]} rotation-x={0.08} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

/** One face-out garment hanging from the rail. Local +z faces the room. */
function Garment({
  x,
  color,
  kind,
  t,
}: {
  x: number;
  color: string;
  kind: "knit" | "cardigan" | "stripe" | "coat" | "tee" | "denim";
  t: Tex;
}) {
  const len = kind === "coat" ? 1.05 : kind === "tee" ? 0.55 : 0.66;
  const map = kind === "stripe" ? t.stripe : kind === "knit" || kind === "cardigan" ? t.knit : undefined;
  const mat = <meshStandardMaterial color={kind === "stripe" ? "#ffffff" : color} map={map} roughness={0.95} />;
  const top = 1.78;
  const sleeveLen = kind === "tee" ? 0.2 : len * 0.82;
  return (
    <group position={[x, 0, 0]}>
      {/* hanger */}
      <mesh position={[0, top + 0.1, 0]}>
        <torusGeometry args={[0.03, 0.006, 6, 16, Math.PI]} />
        <meshStandardMaterial color={C.chrome} metalness={0.8} roughness={0.3} />
      </mesh>
      <Box args={[0.4, 0.015, 0.015]} color="#c8b79c" position={[0, top + 0.02, 0]} />
      {/* body */}
      <mesh position={[0, top - len / 2, 0]} castShadow>
        <boxGeometry args={[0.42, len, 0.07]} />
        {mat}
      </mesh>
      {/* sleeves hang down beside the body */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.24, top - 0.04 - sleeveLen / 2, 0]} rotation-z={s * 0.08} castShadow>
          <boxGeometry args={[0.1, sleeveLen, 0.06]} />
          {mat}
        </mesh>
      ))}
      {/* cuffs / collar details */}
      {kind === "cardigan" && (
        <>
          <Box args={[0.015, len, 0.075]} color="#cbbfa9" position={[0, top - len / 2, 0.001]} />
          {[0.12, 0.25, 0.38, 0.51].map((y) => (
            <mesh key={y} position={[0.03, top - y, 0.038]}>
              <circleGeometry args={[0.012, 12]} />
              <meshStandardMaterial color="#8a7a66" />
            </mesh>
          ))}
        </>
      )}
      {kind === "coat" && (
        <>
          <Box args={[0.44, 0.04, 0.075]} color="#9b8466" position={[0, top - 0.55, 0.002]} />
          <Box args={[0.2, 0.18, 0.074]} color="#b39c7c" position={[0, top - 0.09, 0.003]} />
        </>
      )}
      {kind === "denim" && <Box args={[0.42, 0.03, 0.075]} color="#7f97b2" position={[0, top - len + 0.02, 0.001]} />}
    </group>
  );
}

/** Open wardrobe on the right wall: soft-boy palette. */
function Wardrobe({ t }: { t: Tex }) {
  const clothes: { color: string; kind: Parameters<typeof Garment>[0]["kind"] }[] = [
    { color: "#d8c3a5", kind: "coat" },
    { color: "#efe6d6", kind: "cardigan" },
    { color: "#b9cbe0", kind: "knit" },
    { color: "#ffffff", kind: "stripe" },
    { color: "#c3b8d9", kind: "cardigan" },
    { color: "#a9b8a0", kind: "knit" },
    { color: "#9fb6cf", kind: "denim" },
    { color: "#f2efe9", kind: "tee" },
  ];
  const W = 2.9;
  return (
    <group position={[3.62, 0, -1.55]} rotation-y={-Math.PI / 2}>
      <Hover>
        {/* frame */}
        {[-W / 2, W / 2].map((x) => (
          <Box key={x} args={[0.04, 2.3, 0.04]} color={C.black} position={[x, 1.15, 0]} />
        ))}
        <Cyl r={0.015} h={W} color={C.chrome} metal={0.9} position={[0, 1.9, 0]} rotation-z={Math.PI / 2} />
        {/* top shelf: folded knits + beanie + basket */}
        <Box args={[W + 0.05, 0.035, 0.42]} color={C.oak} position={[0, 2.3, -0.12]} />
        {["#efe6d6", "#c3b8d9", "#a9b8a0", "#d8c3a5"].map((c, i) =>
          [0, 1, 2].map((k) => (
            <RBox
              key={`${i}-${k}`}
              args={[0.34, 0.07, 0.3]}
              color={k === 1 ? "#f2efe9" : c}
              r={0.02}
              position={[-1.05 + i * 0.42, 2.36 + k * 0.072, -0.12]}
            />
          ))
        )}
        <mesh position={[0.85, 2.37, -0.12]} castShadow>
          <sphereGeometry args={[0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#e8dccb" map={t.knit} roughness={1} />
        </mesh>
        <RBox args={[0.3, 0.2, 0.28]} color="#c9a97e" r={0.03} position={[1.2, 2.42, -0.12]} />
        {/* clothes, face out */}
        {clothes.map((c, i) => (
          <Garment key={i} x={-1.22 + i * 0.35} color={c.color} kind={c.kind} t={t} />
        ))}
        {/* shoe shelf */}
        <Box args={[W + 0.05, 0.035, 0.4]} color={C.oak} position={[0, 0.22, -0.1]} />
        {[
          ["#f4f4f4", "#e9e2d6"],
          ["#7a5a43", "#7a5a43"],
          ["#f4f4f4", "#b9cbe0"],
          ["#d8c3a5", "#efe6d6"],
        ].map(([sole, top], i) =>
          [-1, 1].map((s) => (
            <group key={`${i}${s}`} position={[-1.05 + i * 0.7 + s * 0.08, 0.24, -0.05]}>
              <RBox args={[0.09, 0.06, 0.26]} color={sole} r={0.025} position={[0, 0.03, 0]} />
              <RBox args={[0.085, 0.05, 0.13]} color={top} r={0.02} position={[0, 0.08, -0.05]} />
            </group>
          ))
        )}
        {/* tote bag on the frame */}
        <group position={[W / 2 + 0.12, 1.45, 0.02]}>
          <mesh position={[0, 0.18, 0]}>
            <torusGeometry args={[0.1, 0.008, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#e9e2d6" />
          </mesh>
          <Box args={[0.3, 0.34, 0.03]} color="#e9e2d6" position={[0, 0, 0]} />
        </group>
      </Hover>
      {/* round mirror next to the rail */}
      <group position={[-W / 2 - 0.45, 1.5, -0.37]}>
        <mesh>
          <circleGeometry args={[0.32, 48]} />
          <meshStandardMaterial color="#dfe4ea" metalness={0.3} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, -0.005]}>
          <circleGeometry args={[0.34, 48]} />
          <meshStandardMaterial color={C.oak} />
        </mesh>
      </group>
    </group>
  );
}

/** The way out: front wall. Clicking it also leaves for the portfolio. */
function Door({ t }: { t: Tex }) {
  const { onScreen, flying } = useContext(EnterCtx);
  const [hover, setHover] = useState(false);
  return (
    <group position={[1.3, 0, 3.98]} rotation-y={Math.PI}>
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          if (onScreen) document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onScreen?.();
        }}
      >
        {/* frame */}
        <Box args={[1.1, 0.06, 0.06]} color="#e2dbd2" position={[0, 2.2, 0]} />
        <Box args={[0.06, 2.2, 0.06]} color="#e2dbd2" position={[-0.52, 1.1, 0]} />
        <Box args={[0.06, 2.2, 0.06]} color="#e2dbd2" position={[0.52, 1.1, 0]} />
        {/* slab, slightly ajar on hover */}
        <group position={[-0.49, 0, 0]} rotation-y={hover ? -0.25 : 0}>
          <Box args={[0.98, 2.15, 0.04]} color={C.char} rough={0.6} position={[0.49, 1.08, 0]} />
          <Box args={[0.14, 0.02, 0.02]} color={C.chrome} metal={0.9} position={[0.83, 1.05, 0.04]} />
          <Cyl r={0.025} h={0.03} color={C.chrome} metal={0.9} position={[0.88, 1.05, 0.03]} rotation-x={Math.PI / 2} />
        </group>
      </group>
      {/* lit EXIT sign above */}
      <group position={[0, 2.45, 0.02]}>
        <Box args={[0.36, 0.14, 0.04]} color="#1b1c20" />
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.3, 0.09]} />
          <meshBasicMaterial map={t.exit} color={hover ? "#ffffff" : "#d9ffe8"} toneMapped={false} />
        </mesh>
      </group>
      {/* light switch */}
      <Box args={[0.08, 0.12, 0.015]} color="#f6f5f2" position={[0.78, 1.2, 0.01]} />
      {hover && !flying && onScreen && (
        <Html position={[0, 1.7, 0.1]} center distanceFactor={6} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-full bg-white text-[#111] px-3 py-1.5 text-xs font-semibold shadow-xl">
            Leave the room →
          </div>
        </Html>
      )}
    </group>
  );
}

function Scene() {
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
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-1, 3, -1]} intensity={0.8} distance={7} color={C.led} />
      <Rig frozen>
        <group position={[0, -0.9, 0]}>
          <Shell t={t} />
          <Gym t={t} />
          <Bedroom t={t} />
          <Workspace t={t} />
          <Hoop />
          <Enclosure t={t} />
          <Wardrobe t={t} />
          <Door t={t} />
        </group>
      </Rig>
    </>
  );
}

/* Standing in the middle of the room, looking at the desk. */
const EYE = new THREE.Vector3(0.4, 0.75, 0.9);
const LOOK = new THREE.Vector3(0.118, -0.045, -0.992);
const START = EYE.clone().addScaledVector(LOOK, -0.05);

/** Full-screen first-person room. The centre screen (or the door) leads into the portfolio. */
const DreamRoom = ({ onEnter }: { onEnter?: () => void }) => {
  const screen = useRef<THREE.Mesh | null>(null);
  const [flying, setFlying] = useState(false);
  const ctx = useMemo<EnterState>(() => ({ screen, flying, onScreen: () => setFlying(true) }), [flying]);

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <div className="relative h-full w-full bg-[#1b1a18]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: START.toArray(), fov: 72, near: 0.02 }}>
        <EnterCtx.Provider value={ctx}>
          <Scene />
          <CameraFly active={flying} onArrive={onEnter} />
        </EnterCtx.Provider>
        {/* orbiting a pivot 5cm in front of the eye = turning your head */}
        <OrbitControls
          makeDefault
          target={EYE.toArray()}
          enablePan={false}
          enableZoom={false}
          rotateSpeed={-0.35}
          minPolarAngle={0.55}
          maxPolarAngle={2.45}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
};

export default DreamRoom;
