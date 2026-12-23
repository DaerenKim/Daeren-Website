import { useEffect, useRef } from "react";
import { ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useRoom } from "./kit";
import type { Tex } from "./textures";

/* World-space landmarks (the room group sits 0.9 below origin). */
const FLOOR = -0.9;
const R = 0.12;
export const RIM = new THREE.Vector3(2.78, 1.38, 1.9);
const BOARD_X = 3.18;
/* sits in a little stand mid-room, in view as soon as you arrive */
const STAND = new THREE.Vector3(1.25, FLOOR, -0.85);
const STAND_H = 0.92;
const REST = new THREE.Vector3(STAND.x, FLOOR + STAND_H + 0.08, STAND.z);
export const HIGH_SCORE = "19/20";

type Phase = "floor" | "held" | "flight" | "free" | "return";

/** The basketball: rests on the floor, rides in your hands in shoot mode, flies on a parabola. */
export function Ball({ t }: { t: Tex }) {
  const { mode, setMode, shot, netKick, onShotDone } = useRoom();
  const { camera } = useThree();
  const mesh = useRef<THREE.Mesh>(null);
  const s = useRef({
    phase: "floor" as Phase,
    pos: REST.clone(),
    vel: new THREE.Vector3(),
    p0: new THREE.Vector3(),
    target: new THREE.Vector3(),
    apex: 1,
    k: 0,
    free: 0,
    outcome: "make" as "make" | "short" | "long",
    reported: false,
    lastShot: 0,
  });

  // entering/leaving shoot mode
  useEffect(() => {
    const st = s.current;
    if (mode === "shoot" && (st.phase === "floor" || st.phase === "return")) st.phase = "held";
    if (mode !== "shoot" && st.phase !== "floor") st.phase = "return";
  }, [mode]);

  // a new shot from the meter
  useEffect(() => {
    const st = s.current;
    if (!shot || shot.id === st.lastShot || st.phase !== "held") return;
    st.lastShot = shot.id;
    st.outcome = shot.outcome;
    st.p0.copy(st.pos);
    if (shot.outcome === "make") st.target.copy(RIM).add(new THREE.Vector3(0, 0.03, 0));
    else if (shot.outcome === "short") st.target.copy(RIM).add(new THREE.Vector3(-0.24, 0.05, (Math.random() - 0.5) * 0.08));
    else st.target.set(BOARD_X - R, RIM.y + 0.26, RIM.z + (Math.random() - 0.5) * 0.2);
    st.apex = 0.95 + Math.max(0, st.target.y - st.p0.y) * 0.35;
    st.k = 0;
    st.reported = false;
    st.phase = "flight";
  }, [shot]);

  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const fwd = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const side = new THREE.Vector3();

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    const st = s.current;
    const m = mesh.current;
    if (!m) return;

    if (st.phase === "held") {
      camera.getWorldDirection(fwd);
      // on narrow screens hold it further out and off to the side so it doesn't hide the hoop
      const narrow = (camera as THREE.PerspectiveCamera).aspect < 1;
      tmp.copy(camera.position).addScaledVector(fwd, narrow ? 0.85 : 0.5);
      if (narrow) tmp.add(side.crossVectors(fwd, camera.up).normalize().multiplyScalar(0.1));
      tmp.y -= 0.2 - Math.sin(clock.elapsedTime * 2.2) * 0.008;
      st.pos.lerp(tmp, 1 - Math.exp(-dt * 14));
    } else if (st.phase === "flight") {
      st.k = Math.min(1, st.k + dt / 0.95);
      const k = st.k;
      st.pos.lerpVectors(st.p0, st.target, k);
      st.pos.y += 4 * st.apex * k * (1 - k);
      m.rotation.z += dt * 9; // backspin
      if (k >= 1) {
        st.phase = "free";
        st.free = 0;
        if (st.outcome === "make") {
          st.vel.set(0.05, -2.3, 0);
          netKick.current = 1;
        } else if (st.outcome === "short") st.vel.set(-1.5, 1.7, (Math.random() - 0.5) * 0.7);
        else st.vel.set(-1.9, 0.5, (Math.random() - 0.5) * 0.9);
        if (!st.reported) {
          st.reported = true;
          onShotDone(st.outcome === "make");
        }
      }
    } else if (st.phase === "free") {
      st.free += dt;
      st.vel.y -= 9.8 * dt;
      st.pos.addScaledVector(st.vel, dt);
      if (st.pos.y < FLOOR + R) {
        st.pos.y = FLOOR + R;
        st.vel.y = Math.abs(st.vel.y) < 0.5 ? 0 : -st.vel.y * 0.55;
        st.vel.x *= 0.82;
        st.vel.z *= 0.82;
      }
      for (const ax of ["x", "z"] as const) {
        if (Math.abs(st.pos[ax]) > 3.85) {
          st.pos[ax] = Math.sign(st.pos[ax]) * 3.85;
          st.vel[ax] *= -0.5;
        }
      }
      m.rotation.z -= st.vel.x * dt * 6;
      m.rotation.x += st.vel.z * dt * 6;
      if (st.free > 1.9) st.phase = mode === "shoot" ? "held" : "return";
    } else if (st.phase === "return") {
      st.pos.lerp(REST, 1 - Math.exp(-dt * 5));
      if (st.pos.distanceTo(REST) < 0.01) st.phase = "floor";
    }
    m.position.copy(st.pos);
    // a gentle glow while it waits on the stand, so people notice it
    if (mat.current) mat.current.emissiveIntensity = st.phase === "floor" && mode === "look" ? 0.18 + Math.sin(clock.elapsedTime * 3) * 0.12 : 0;
  });

  const pick = (e: ThreeEvent<MouseEvent>) => {
    if (mode !== "look") return;
    e.stopPropagation();
    setMode("shoot");
  };

  return (
    <>
      <mesh
        ref={mesh}
        position={REST.toArray()}
        castShadow
        onClick={pick}
        onPointerOver={() => mode === "look" && (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <sphereGeometry args={[R, 32, 32]} />
        <meshStandardMaterial ref={mat} map={t.ball} roughness={0.8} emissive="#ff8a3d" emissiveIntensity={0} />
      </mesh>

      {/* stand: weighted base, slim pole, cup ring */}
      <group position={STAND.toArray()} onClick={pick}>
        <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.03, 32]} />
          <meshStandardMaterial color="#1c1d21" roughness={0.5} />
        </mesh>
        <mesh position={[0, STAND_H / 2, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, STAND_H, 12]} />
          <meshStandardMaterial color="#1c1d21" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, STAND_H, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.085, 0.008, 8, 32]} />
          <meshStandardMaterial color="#1c1d21" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>

      {mode === "look" && (
        <Html position={[REST.x, REST.y + 0.26, REST.z]} center zIndexRange={[16, 0]}>
          <button onClick={() => setMode("shoot")} className="ball-badge">
            <span className="text-base leading-none">🏀</span>
            <span>
              <b>Shoot hoops</b>
              <small>Beat my {HIGH_SCORE}?</small>
            </span>
          </button>
        </Html>
      )}
    </>
  );
}
