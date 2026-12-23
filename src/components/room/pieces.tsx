import { useMemo, useRef, useState } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Books, Box, C, Cyl, Glow, Hit, Hover, Plant, RBox, Strip, useRoom } from "./kit";
import type { Tex } from "./textures";

/* ------------------------------------------------------------------
   Room shell
------------------------------------------------------------------- */
export function Shell({ t }: { t: Tex }) {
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
export function Gym({ t }: { t: Tex }) {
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

      <Hit to="bench">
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
        {/* barbell lives in Bench.tsx so it can be lifted */}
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
      </Hit>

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
export function Bedroom({ t }: { t: Tex }) {
  const zc = 1.5;
  return (
    <group>
      {/* LED wash behind the headboard */}
      <Glow map={t.glowR} size={[3.2, 2]} position={[-3.99, 0.95, zc]} rotation-y={Math.PI / 2} opacity={0.6} />
      <Hit to="bed">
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
      </Hit>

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
  const { screen, mode, setMode } = useRoom();
  const glow = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = glow.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = 0.22 + Math.sin(clock.elapsedTime * 3) * 0.18;
  });
  const next = mode === "look" ? "desk" : mode === "desk" ? "enter" : null;
  const go = (e?: ThreeEvent<MouseEvent>) => {
    if (!next) return;
    e?.stopPropagation();
    setMode(next);
  };
  return (
    <Hover>
      {[
        { x: dx - 0.98, r: 0.28, z: -3.66, s: 0 },
        { x: dx, r: 0, z: -3.78, s: 1 },
        { x: dx + 0.98, r: -0.28, z: -3.66, s: 2 },
      ].map((m) => {
        const main = m.s === 1;
        return (
          <group key={m.s} position={[m.x, 0, m.z]} rotation-y={m.r}>
            <Box args={[0.24, 0.015, 0.16]} color={C.black} position={[0, 0.782, 0]} />
            <Box args={[0.04, 0.35, 0.035]} color={C.black} position={[0, 0.95, -0.05]} />
            <RBox args={[0.98, 0.57, 0.035]} color={C.black} r={0.01} rough={0.4} position={[0, 1.2, 0]} />
            <mesh
              ref={main ? screen : undefined}
              position={[0, 1.2, 0.019]}
              onClick={main ? go : undefined}
              onPointerOver={main ? () => next && (document.body.style.cursor = "pointer") : undefined}
              onPointerOut={main ? () => (document.body.style.cursor = "") : undefined}
            >
              <planeGeometry args={[0.95, 0.54]} />
              <meshBasicMaterial map={main ? t.site : t.screens[m.s]} toneMapped={false} />
            </mesh>
            {main && next && (
              <>
                <mesh ref={glow} position={[0, 1.2, 0.016]}>
                  <planeGeometry args={[1.12, 0.7]} />
                  <meshBasicMaterial color="#9cc2ff" transparent opacity={0.3} toneMapped={false} depthWrite={false} />
                </mesh>
                <Html position={[0, mode === "desk" ? 0.86 : 1.2, 0.03]} center zIndexRange={[20, 0]}>
                  <button
                    onClick={() => go()}
                    className="click-me whitespace-nowrap rounded-full bg-white text-[#111] px-4 py-2 text-sm font-semibold shadow-xl"
                  >
                    {mode === "desk" ? "Click to go in →" : "Click me 👆"}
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

/* ------------------------------------------------------------------
   Desk: back wall
------------------------------------------------------------------- */
export function Workspace({ t }: { t: Tex }) {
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
export function Hoop() {
  const net = useMemo(() => new THREE.CylinderGeometry(0.22, 0.14, 0.38, 14, 3, true), []);
  const netRef = useRef<THREE.Mesh>(null);
  const { netKick } = useRoom();
  useFrame(({ clock }, dt) => {
    const k = netKick.current;
    if (!netRef.current) return;
    netRef.current.scale.set(1 - k * 0.12, 1 + Math.sin(clock.elapsedTime * 28) * 0.18 * k + k * 0.15, 1 - k * 0.12);
    netKick.current = Math.max(0, k - dt * 1.4);
  });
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
        <mesh ref={netRef} geometry={net} position={[0, 2.09, 0.42]}>
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.85} />
        </mesh>
      </Hover>
      {/* sneakers (the ball lives in Ball.tsx) */}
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

/* ------------------------------------------------------------------
   Closing the box: right + front walls, ceiling with fan and downlights
------------------------------------------------------------------- */
export function Enclosure({ t }: { t: Tex }) {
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

/** The way out: front wall. Clicking it leaves for the portfolio. */
export function Door({ t }: { t: Tex }) {
  const { mode, setMode } = useRoom();
  const [hover, setHover] = useState(false);
  const leaf = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (leaf.current) leaf.current.rotation.y = THREE.MathUtils.damp(leaf.current.rotation.y, hover || mode === "leave" ? -0.35 : 0, 6, dt);
  });
  return (
    <group position={[1.3, 0, 3.98]} rotation-y={Math.PI}>
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          if (mode !== "look") return;
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          if (mode !== "look") return;
          e.stopPropagation();
          setMode("leave");
        }}
      >
        <Box args={[1.1, 0.06, 0.06]} color="#e2dbd2" position={[0, 2.2, 0]} />
        <Box args={[0.06, 2.2, 0.06]} color="#e2dbd2" position={[-0.52, 1.1, 0]} />
        <Box args={[0.06, 2.2, 0.06]} color="#e2dbd2" position={[0.52, 1.1, 0]} />
        <group ref={leaf} position={[-0.49, 0, 0]}>
          <Box args={[0.98, 2.15, 0.04]} color={C.char} rough={0.6} position={[0.49, 1.08, 0]} />
          <Box args={[0.14, 0.02, 0.02]} color={C.chrome} metal={0.9} position={[0.83, 1.05, 0.04]} />
          <Cyl r={0.025} h={0.03} color={C.chrome} metal={0.9} position={[0.88, 1.05, 0.03]} rotation-x={Math.PI / 2} />
        </group>
      </group>
      <group position={[0, 2.45, 0.02]}>
        <Box args={[0.36, 0.14, 0.04]} color="#1b1c20" />
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.3, 0.09]} />
          <meshBasicMaterial map={t.exit} color={hover ? "#ffffff" : "#d9ffe8"} toneMapped={false} />
        </mesh>
      </group>
      <Box args={[0.08, 0.12, 0.015]} color="#f6f5f2" position={[0.78, 1.2, 0.01]} />
    </group>
  );
}
