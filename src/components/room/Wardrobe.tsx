import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Box, C, Cyl, Hit, RBox, useRoom } from "./kit";
import { canvasTex, type Tex } from "./textures";

/* ------------------------------------------------------------------
   Fabric
------------------------------------------------------------------- */
export type Fabric = "knit" | "stripe" | "denim" | "cord" | "linen" | "wool";

export function useFabrics(t: Tex) {
  return useMemo(() => {
    const noise = (base: string, dots = 1800, a = 0.07) =>
      canvasTex(128, 128, (g) => {
        g.fillStyle = base;
        g.fillRect(0, 0, 128, 128);
        for (let i = 0; i < dots; i++) {
          g.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
          g.fillRect(Math.random() * 128, Math.random() * 128, 1.2, 1.2);
        }
      });
    const denim = canvasTex(128, 128, (g) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = "rgba(20,40,80,0.18)";
      for (let i = -128; i < 128; i += 3) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 128, 128);
        g.stroke();
      }
    });
    const cord = canvasTex(128, 128, (g) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, 128, 128);
      for (let x = 0; x < 128; x += 6) {
        const gr = g.createLinearGradient(x, 0, x + 6, 0);
        gr.addColorStop(0, "rgba(0,0,0,0.18)");
        gr.addColorStop(0.5, "rgba(255,255,255,0.1)");
        gr.addColorStop(1, "rgba(0,0,0,0.18)");
        g.fillStyle = gr;
        g.fillRect(x, 0, 6, 128);
      }
    });
    const wool = noise("#ffffff", 3000, 0.06);
    const linen = noise("#ffffff", 2200, 0.05);
    for (const tx of [denim, cord, wool, linen]) {
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(3, 3);
    }
    return { knit: t.knit, stripe: t.stripe, denim, cord, wool, linen } as Record<Fabric, THREE.Texture>;
  }, [t]);
}

export const fabricMat = (color: string, map: THREE.Texture) =>
  new THREE.MeshPhysicalMaterial({
    color,
    map,
    roughness: 0.95,
    sheen: 1,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5),
  });

/* ------------------------------------------------------------------
   A garment silhouette (shoulders, sleeves, neckline), extruded with a
   soft bevel so the edges read like folded fabric. Top sits at y = 0.
------------------------------------------------------------------- */
function garmentGeometry(L: number, sleeve: "long" | "short", flare = 0) {
  const hem = 0.19 + flare;
  const sh = 0.215;
  const cuff = sleeve === "long" ? L * 0.14 : L - 0.3;
  const s = new THREE.Shape();
  s.moveTo(-hem, 0);
  s.lineTo(hem, 0);
  s.lineTo(0.2, L - 0.27);
  s.lineTo(0.235, cuff);
  s.lineTo(0.275, cuff + 0.01);
  s.lineTo(0.27, L - 0.1);
  s.quadraticCurveTo(0.235, L - 0.025, 0.075, L - 0.012);
  s.quadraticCurveTo(0, L - 0.075, -0.075, L - 0.012);
  s.quadraticCurveTo(-0.235, L - 0.025, -0.27, L - 0.1);
  s.lineTo(-0.275, cuff + 0.01);
  s.lineTo(-0.235, cuff);
  s.lineTo(-0.2, L - 0.27);
  s.closePath();
  const depth = 0.03;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, -L, -depth / 2);
  // UVs from the shape are in metres; scale so textures tile sensibly
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 2.2);
  return geo;
}

function Hanger() {
  const bar = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.21, -0.035, 0),
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(0.21, -0.035, 0)
    );
    return new THREE.TubeGeometry(curve, 16, 0.009, 6, false);
  }, []);
  return (
    <group>
      <mesh geometry={bar} castShadow>
        <meshStandardMaterial color="#c8a77c" roughness={0.6} />
      </mesh>
      <Cyl r={0.004} h={0.04} color={C.chrome} metal={0.9} position={[0, 0.03, 0]} />
      <mesh position={[0, 0.065, 0]}>
        <torusGeometry args={[0.02, 0.004, 6, 16, Math.PI * 1.3]} />
        <meshStandardMaterial color={C.chrome} metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

type Item = { color: string; fabric: Fabric; L: number; sleeve?: "long" | "short"; flare?: number };

const hanging: Item[] = [
  { color: "#cbb08c", fabric: "wool", L: 1.02, flare: 0.04 }, // camel trench
  { color: "#efe6d6", fabric: "knit", L: 0.64 }, // cream cardigan
  { color: "#f6f4ef", fabric: "linen", L: 0.74 }, // white linen shirt
  { color: "#ffffff", fabric: "stripe", L: 0.74 }, // blue stripe shirt
  { color: "#b9cbe0", fabric: "knit", L: 0.62 }, // powder blue knit
  { color: "#a9b8a0", fabric: "knit", L: 0.62 }, // sage knit
  { color: "#9fb6cf", fabric: "denim", L: 0.66 }, // light-wash denim jacket
  { color: "#8b6f57", fabric: "cord", L: 0.7 }, // brown cord overshirt
  { color: "#c3b8d9", fabric: "knit", L: 0.63 }, // lavender cardigan
  { color: "#e8dccb", fabric: "wool", L: 0.98, flare: 0.03 }, // oat long coat
  { color: "#f2efe9", fabric: "linen", L: 0.56, sleeve: "short" }, // white tee
  { color: "#d8c3a5", fabric: "linen", L: 0.56, sleeve: "short" }, // beige tee
  { color: "#6e7f96", fabric: "knit", L: 0.62 }, // slate knit
];

function Garment({ item, fabrics, i }: { item: Item; fabrics: Record<Fabric, THREE.Texture>; i: number }) {
  const geo = useMemo(() => garmentGeometry(item.L, item.sleeve ?? "long", item.flare), [item]);
  const mat = useMemo(() => fabricMat(item.color, fabrics[item.fabric]), [item, fabrics]);
  const jitter = ((i * 37) % 7) / 7 - 0.5;
  return (
    <group rotation-y={Math.PI / 2 + jitter * 0.5} rotation-z={jitter * 0.03}>
      <Hanger />
      <mesh geometry={geo} material={mat} position={[0, -0.035, 0]} castShadow receiveShadow />
    </group>
  );
}

/* ------------------------------------------------------------------
   Folded stuff, caps, bottles, shoes
------------------------------------------------------------------- */
function Folded({ color, map, ...p }: { color: string; map: THREE.Texture } & JSX.IntrinsicElements["group"]) {
  const mat = useMemo(() => fabricMat(color, map), [color, map]);
  return (
    <group {...p}>
      <mesh material={mat} position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.07, 0.28]} />
      </mesh>
      <mesh material={mat} position={[0, 0.035, 0.141]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 0.32, 12, 1, false, 0, Math.PI]} />
      </mesh>
    </group>
  );
}

function Cap({ color, ...p }: { color: string } & JSX.IntrinsicElements["group"]) {
  return (
    <group {...p}>
      <mesh castShadow>
        <sphereGeometry args={[0.09, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.003, 0.1]} rotation-x={-0.12} scale={[1, 0.08, 0.7]}>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 24, 1, false, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function BucketHat({ color, ...p }: { color: string } & JSX.IntrinsicElements["group"]) {
  return (
    <group {...p}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.085, 0.09, 24]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[0, 0.006, 0]}>
        <cylinderGeometry args={[0.085, 0.13, 0.012, 32]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </group>
  );
}

function Bottle({ h, color, ...p }: { h: number; color: string } & JSX.IntrinsicElements["group"]) {
  return (
    <group {...p}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[0.06, h, 0.04]} />
        <meshPhysicalMaterial color={color} transparent opacity={0.55} roughness={0.05} clearcoat={1} />
      </mesh>
      <Cyl r={0.014} h={0.03} color="#c9a36b" metal={0.7} position={[0, h + 0.015, 0]} />
    </group>
  );
}

function Shoe({ sole, upper, ...p }: { sole: string; upper: string } & JSX.IntrinsicElements["group"]) {
  return (
    <group {...p}>
      <RBox args={[0.1, 0.035, 0.27]} color={sole} r={0.015} position={[0, 0.018, 0]} />
      <RBox args={[0.092, 0.07, 0.2]} color={upper} r={0.03} position={[0, 0.06, -0.025]} />
      <mesh position={[0, 0.045, 0.085]} scale={[1, 0.7, 1.2]} castShadow>
        <sphereGeometry args={[0.046, 16, 12]} />
        <meshStandardMaterial color={upper} roughness={0.8} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------
   The wardrobe: right wall. Local +z faces into the room.
------------------------------------------------------------------- */
const W = 2.9;
const D = 0.6;
const H = 2.48;
const DIV = 0.25; // divider: hanging section left, shelves right

export function Wardrobe({ t }: { t: Tex }) {
  const { mode } = useRoom();
  const open = mode === "closet" || mode === "dress";
  const fabrics = useFabrics(t);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const lamp = useRef<THREE.PointLight>(null);
  const led = useRef<THREE.MeshBasicMaterial[]>([]);

  // bifold pairs: the outer leaf swings on the carcass, the inner leaf folds back flat against it,
  // so the whole opening is clear (no leaves sticking out in the middle of the view)
  // [hinge x, panel direction, outer open angle, inner fold angle]
  const pairs: [number, 1 | -1, number, number][] = [
    [-W / 2, 1, -1.62, -(Math.PI - 0.1)],
    [W / 2, -1, 1.62, Math.PI - 0.1],
  ];
  const inner = useRef<(THREE.Group | null)[]>([]);
  const dw = W / 4 - 0.006;

  useFrame((_, dt) => {
    pairs.forEach(([, , ang, fold], i) => {
      const o = doors.current[i];
      const f = inner.current[i];
      if (o) o.rotation.y = THREE.MathUtils.damp(o.rotation.y, open ? ang : 0, 4 + i * 0.4, dt);
      if (f) f.rotation.y = THREE.MathUtils.damp(f.rotation.y, open ? fold : 0, 3.6 + i * 0.4, dt);
    });
    if (lamp.current) lamp.current.intensity = THREE.MathUtils.damp(lamp.current.intensity, open ? 1.1 : 0, 4, dt);
    led.current.forEach((m) => m && (m.opacity = THREE.MathUtils.damp(m.opacity, open ? 1 : 0, 4, dt)));
  });

  const oak = "#d6bf9c";
  const cream = "#ece4d8";
  const leftMid = (-W / 2 + DIV) / 2;
  const rightMid = (DIV + W / 2) / 2;
  const rw = W / 2 - DIV - 0.04;

  return (
    <group position={[3.7, 0, -1.55]} rotation-y={-Math.PI / 2}>
      <Hit to="closet">
        {/* carcass */}
        <Box args={[W, H, 0.02]} color={oak} position={[0, H / 2, -D / 2 + 0.01]} />
        <Box args={[0.03, H, D]} color={cream} position={[-W / 2 + 0.015, H / 2, 0]} />
        <Box args={[0.03, H, D]} color={cream} position={[W / 2 - 0.015, H / 2, 0]} />
        <Box args={[W, 0.03, D]} color={cream} position={[0, H - 0.015, 0]} />
        <Box args={[W, 0.08, D]} color={cream} position={[0, 0.04, 0]} />
        <Box args={[0.025, H - 0.1, D - 0.02]} color={oak} position={[DIV, H / 2, 0]} />

        {/* LED strips inside, glow when open */}
        {[leftMid, rightMid].map((x, i) => (
          <mesh key={x} position={[x, H - 0.05, D / 2 - 0.06]}>
            <boxGeometry args={[i ? rw : W / 2 + DIV - 0.1, 0.01, 0.015]} />
            <meshBasicMaterial
              ref={(m) => {
                if (m) led.current[i] = m;
              }}
              color={C.ledHot}
              transparent
              opacity={0}
              toneMapped={false}
            />
          </mesh>
        ))}
        <pointLight ref={lamp} position={[0, H - 0.3, 0.2]} intensity={0} distance={2.4} color="#ffe2bd" />

        {/* left: hanging rail + top shelf + shoe floor */}
        <Box args={[W / 2 + DIV - 0.05, 0.025, D - 0.04]} color={oak} position={[leftMid, 2.2, 0]} />
        <Cyl r={0.013} h={W / 2 + DIV - 0.06} color={C.chrome} metal={0.9} position={[leftMid, 2.06, 0]} rotation-z={Math.PI / 2} />
        {hanging.map((item, i) => (
          <group key={i} position={[-W / 2 + 0.12 + i * 0.113, 2.03, 0]}>
            <Garment item={item} fabrics={fabrics} i={i} />
          </group>
        ))}
        <RBox args={[0.5, 0.24, 0.4]} color="#efe9df" r={0.03} position={[leftMid - 0.4, 2.33, -0.02]} />
        <RBox args={[0.5, 0.24, 0.4]} color="#d9cbb4" r={0.03} position={[leftMid + 0.2, 2.33, -0.02]} />
        {[
          ["#f4f4f4", "#f4f4f4"],
          ["#4a3527", "#6b4a35"],
          ["#e9e2d6", "#b9cbe0"],
          ["#c7a477", "#c7a477"],
          ["#f4f4f4", "#a9b8a0"],
        ].map(([sole, upper], i) =>
          [-1, 1].map((s) => (
            <Shoe key={`${i}${s}`} sole={sole} upper={upper} position={[-W / 2 + 0.16 + i * 0.3 + s * 0.055, 0.08, 0.02]} />
          ))
        )}

        {/* right: shelves + drawers */}
        {[0.86, 1.32, 1.78, 2.2].map((y) => (
          <Box key={y} args={[rw, 0.025, D - 0.04]} color={oak} position={[rightMid, y, 0]} />
        ))}
        {[0.27, 0.62].map((y) => (
          <group key={y} position={[rightMid, y, D / 2 - 0.04]}>
            <Box args={[rw - 0.02, 0.32, 0.02]} color={cream} />
            <Box args={[0.22, 0.012, 0.02]} color={C.black} position={[0, 0.08, 0.015]} />
          </group>
        ))}
        {/* folded knits */}
        {[
          ["#efe6d6", "#c3b8d9", "#efe6d6"],
          ["#a9b8a0", "#f2efe9", "#b9cbe0"],
          ["#d8c3a5", "#8b6f57", "#e8dccb"],
        ].map((stack, si) =>
          stack.map((col, k) => (
            <Folded
              key={`${si}${k}`}
              color={col}
              map={fabrics.knit}
              position={[rightMid - 0.36 + si * 0.36, 1.792 + k * 0.072, -0.03 + ((k * 13) % 3) * 0.008]}
              rotation-y={((k * 7) % 3) * 0.02 - 0.02}
            />
          ))
        )}
        {/* caps, bucket hat, perfume */}
        <Cap color="#e8dccb" position={[rightMid - 0.38, 1.333, 0]} rotation-y={0.4} />
        <Cap color="#3f4a5c" position={[rightMid - 0.18, 1.333, -0.05]} rotation-y={0.2} />
        <BucketHat color="#a9b8a0" position={[rightMid + 0.08, 1.333, 0]} />
        <Bottle h={0.11} color="#f2d9c4" position={[rightMid + 0.28, 1.333, 0.08]} />
        <Bottle h={0.09} color="#c9d6e6" position={[rightMid + 0.36, 1.333, 0.02]} />
        <Bottle h={0.13} color="#e9e2d6" position={[rightMid + 0.44, 1.333, 0.1]} />
        {/* watch tray + rolled belt + sunglasses */}
        <group position={[rightMid - 0.2, 0.873, 0.02]}>
          <Box args={[0.34, 0.04, 0.2]} color="#3a3b40" position={[0, 0.02, 0]} />
          {[-0.1, 0, 0.1].map((x, i) => (
            <group key={x} position={[x, 0.05, 0]}>
              <Cyl r={0.025} h={0.012} color={["#d9d4cc", "#2b2d33", "#c9a36b"][i]} metal={0.8} rotation-x={Math.PI / 2} />
            </group>
          ))}
        </group>
        <mesh position={[rightMid + 0.2, 0.9, 0.05]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.045, 0.02, 8, 24]} />
          <meshStandardMaterial color="#5b4131" roughness={0.6} />
        </mesh>
        <group position={[rightMid + 0.38, 0.88, 0.08]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.035, 0, 0]} rotation-x={-Math.PI / 2.4}>
              <circleGeometry args={[0.028, 20]} />
              <meshStandardMaterial color="#2a2522" roughness={0.1} metalness={0.4} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
        {/* tote on a hook inside the side panel */}
        <group position={[W / 2 - 0.08, 1.55, 0.02]} rotation-y={-Math.PI / 2}>
          <mesh position={[0, 0.2, 0]}>
            <torusGeometry args={[0.1, 0.008, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#e9e2d6" />
          </mesh>
          <Box args={[0.3, 0.34, 0.03]} color="#e9e2d6" position={[0, 0, 0]} />
        </group>

        {/* doors */}
        {pairs.map(([hx, dir], i) => (
          <group
            key={i}
            ref={(g) => {
              doors.current[i] = g;
            }}
            position={[hx, 0.08, D / 2 + 0.012]}
          >
            <RBox args={[dw, H - 0.11, 0.024]} color={cream} r={0.006} rough={0.6} position={[(dir * dw) / 2, (H - 0.11) / 2, 0]} />
            <group
              ref={(g) => {
                inner.current[i] = g;
              }}
              position={[dir * (dw + 0.006), 0, 0]}
            >
              <RBox args={[dw, H - 0.11, 0.024]} color={cream} r={0.006} rough={0.6} position={[(dir * dw) / 2, (H - 0.11) / 2, 0]} />
              <Box args={[0.016, 0.42, 0.02]} color={C.black} position={[dir * (dw - 0.05), 1.15, 0.025]} />
            </group>
          </group>
        ))}
      </Hit>

      {/* round mirror + tote on the wall beside it */}
      <group position={[W / 2 + 0.5, 1.5, -D / 2 + 0.01]}>
        <mesh position={[0, 0, 0.006]}>
          <circleGeometry args={[0.32, 48]} />
          <meshStandardMaterial color="#dfe4ea" metalness={0.3} roughness={0.1} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.345, 48]} />
          <meshStandardMaterial color={C.oak} />
        </mesh>
      </group>
    </group>
  );
}
