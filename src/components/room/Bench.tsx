import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C, Cyl, RBox, useRoom } from "./kit";
import { BOTTOMS, TOPS } from "./Dress";

/* Room-local coordinates (floor at y = 0), matching the rack in pieces.tsx. */
const CX = -2.75;
const RACK = new THREE.Vector3(CX, 1.42, -2.565);
const CHEST_Z = -3.22;
const TOP = new THREE.Vector3(CX, 1.12, CHEST_Z);
const BOTTOM = new THREE.Vector3(CX, 0.73, CHEST_Z);
const PAD = 0.46;

/* Bumper plates per side, heaviest first. */
const PLATES: { kg: number; r: number; w: number; color: string }[] = [
  { kg: 25, r: 0.225, w: 0.06, color: "#b8423a" },
  { kg: 20, r: 0.225, w: 0.05, color: "#3d5f9a" },
  { kg: 15, r: 0.2, w: 0.045, color: "#c9a23a" },
  { kg: 10, r: 0.17, w: 0.04, color: "#4c7a55" },
  { kg: 5, r: 0.12, w: 0.03, color: "#e9e6df" },
  { kg: 2.5, r: 0.09, w: 0.025, color: "#2a2b30" },
];

export function platesFor(kg: number) {
  let side = Math.max(0, (kg - 20) / 2);
  const out: (typeof PLATES)[number][] = [];
  for (const p of PLATES) {
    while (side >= p.kg - 1e-6) {
      out.push(p);
      side -= p.kg;
    }
  }
  return out;
}

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/* Upper arm + forearm between a shoulder and a hand, elbows flaring out and down. */
const up = new THREE.Vector3(0, 1, 0);
function placeLimb(mesh: THREE.Mesh | null, a: THREE.Vector3, b: THREE.Vector3) {
  if (!mesh) return;
  const d = b.clone().sub(a);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(1, d.length(), 1);
  mesh.quaternion.setFromUnitVectors(up, d.normalize());
}
function elbow(s: THREE.Vector3, h: THREE.Vector3, side: number, L = 0.31) {
  const d = h.clone().sub(s);
  const D = Math.min(d.length(), 2 * L - 0.001);
  const m = s.clone().addScaledVector(d.clone().normalize(), D / 2);
  const bend = new THREE.Vector3(side, -0.9, 0.15);
  const n = d.clone().normalize();
  bend.addScaledVector(n, -bend.dot(n)).normalize();
  return m.addScaledVector(bend, Math.sqrt(Math.max(0, L * L - (D / 2) ** 2)));
}

/** The barbell (racked until you sit down) and a lifter who appears in bench mode. */
export function Bench() {
  const { mode, kg, lift, onLiftDone, outfit } = useRoom();
  const bar = useRef<THREE.Group>(null);
  const arms = useRef<(THREE.Mesh | null)[]>([]);
  const st = useRef({ phase: "racked" as "racked" | "unrack" | "hold" | "rep" | "rerack", k: 0, from: RACK.clone(), pos: RACK.clone(), lastLift: 0, ok: true });
  const plates = useMemo(() => platesFor(kg), [kg]);
  const on = mode === "bench";

  useEffect(() => {
    const s = st.current;
    s.from.copy(s.pos);
    s.k = 0;
    s.phase = on ? "unrack" : "rerack";
  }, [on]);

  useEffect(() => {
    const s = st.current;
    if (!lift || lift.id === s.lastLift) return;
    s.lastLift = lift.id;
    s.ok = lift.ok;
    s.k = 0;
    s.phase = "rep";
  }, [lift]);

  const shoulder = useMemo(() => [-1, 1].map((x) => new THREE.Vector3(CX + x * 0.19, PAD + 0.17, -3.36)), []);

  useFrame(({ clock }, dt) => {
    const s = st.current;
    const p = s.pos;
    if (s.phase === "unrack" || s.phase === "rerack") {
      s.k = Math.min(1, s.k + dt / 0.9);
      const to = s.phase === "unrack" ? TOP : RACK;
      p.lerpVectors(s.from, to, ease(s.k));
      p.y += Math.sin(s.k * Math.PI) * 0.06;
      if (s.k >= 1) s.phase = s.phase === "unrack" ? "hold" : "racked";
    } else if (s.phase === "hold") {
      p.copy(TOP);
      p.y += Math.sin(clock.elapsedTime * 1.6) * 0.004;
    } else if (s.phase === "rep") {
      s.k += dt;
      const t = s.k;
      const at = (a: number) => p.lerpVectors(TOP, BOTTOM, a);
      if (t < 0.8) at(ease(t / 0.8));
      else if (s.ok) {
        at(1 - ease(Math.min(1, (t - 0.8) / 0.65)));
        if (t >= 1.45) {
          s.phase = "hold";
          onLiftDone();
        }
      } else if (t < 2.0) {
        // grinding... and stuck
        at(1 - 0.32 * ease((t - 0.8) / 1.2));
        p.x += Math.sin(t * 60) * 0.004;
        p.y += Math.sin(t * 47) * 0.004;
      } else if (t < 2.4) at(0.68 + 0.32 * ease((t - 2.0) / 0.4));
      else {
        // the spotter helps it back up
        at(1 - ease(Math.min(1, (t - 2.4) / 1.1)));
        if (t >= 3.5) {
          s.phase = "hold";
          onLiftDone();
        }
      }
    }
    if (bar.current) bar.current.position.copy(p);

    // arms follow the bar
    [-1, 1].forEach((x, i) => {
      const hand = p.clone().add(new THREE.Vector3(x * 0.4, -0.02, 0));
      const e = elbow(shoulder[i], hand, x);
      placeLimb(arms.current[i * 2], shoulder[i], e);
      placeLimb(arms.current[i * 2 + 1], e, hand);
    });
  });

  const top = TOPS[outfit.top];
  const bottom = BOTTOMS[outfit.bottom];
  const skin = "#e6c3a5";

  // plates stacked outward from the collars
  let off = 0.72;
  const stack = plates.map((pl) => {
    const x = off + pl.w / 2;
    off += pl.w + 0.004;
    return { ...pl, x };
  });

  return (
    <group>
      <group ref={bar} position={RACK.toArray()}>
        <Cyl r={0.016} h={2.2} color={C.chrome} metal={0.9} rotation-z={Math.PI / 2} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Cyl r={0.026} h={0.03} color={C.chrome} metal={0.9} position={[s * 0.705, 0, 0]} rotation-z={Math.PI / 2} />
            {stack.map((pl, i) => (
              <Cyl key={i} r={pl.r} h={pl.w} color={pl.color} position={[s * pl.x, 0, 0]} rotation-z={Math.PI / 2} />
            ))}
            <Cyl r={0.03} h={0.04} color={C.chrome} metal={0.9} position={[s * (off + 0.02), 0, 0]} rotation-z={Math.PI / 2} />
          </group>
        ))}
      </group>

      {/* the lifter, lying on the bench with feet planted */}
      <group visible={on}>
        {/* head + hair */}
        <mesh position={[CX, PAD + 0.13, -3.55]} scale={[1, 1, 1.1]} castShadow>
          <sphereGeometry args={[0.1, 24, 18]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        <mesh position={[CX, PAD + 0.12, -3.58]} rotation-x={-Math.PI / 2 - 0.5} scale={[1.05, 1.05, 1.1]}>
          <sphereGeometry args={[0.103, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1d1a18" roughness={0.9} />
        </mesh>
        {/* torso in today's top */}
        <RBox args={[0.38, 0.2, 0.55]} r={0.08} color={top.color} rough={0.95} position={[CX, PAD + 0.1, -3.18]} />
        {/* hips + legs in today's bottoms */}
        <RBox args={[0.34, 0.17, 0.26]} r={0.07} color={bottom.color} rough={0.95} position={[CX, PAD + 0.085, -2.8]} />
        {[-1, 1].map((x) => (
          <group key={x}>
            <mesh position={[CX + x * 0.1, PAD + 0.07, -2.5]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.075, 0.068, 0.42, 16]} />
              <meshStandardMaterial color={bottom.color} roughness={0.95} />
            </mesh>
            <mesh position={[CX + x * 0.13, (PAD + 0.07) / 2, -2.28]} castShadow>
              <cylinderGeometry args={[0.064, 0.058, PAD + 0.07, 16]} />
              <meshStandardMaterial color={bottom.fit === "shorts" ? skin : bottom.color} roughness={0.95} />
            </mesh>
            <RBox args={[0.1, 0.08, 0.25]} r={0.03} color="#f2f0ec" position={[CX + x * 0.13, 0.04, -2.2]} />
          </group>
        ))}
        {/* arms: upper, fore, upper, fore */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              arms.current[i] = m;
            }}
            castShadow
          >
            <cylinderGeometry args={[i % 2 ? 0.036 : 0.048, i % 2 ? 0.032 : 0.042, 1, 12]} />
            <meshStandardMaterial color={i % 2 || top.sleeve === "short" ? skin : top.color} roughness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
