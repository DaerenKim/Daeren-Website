import type * as THREE from "three";
import { useRoom } from "./kit";
import type { Tex } from "./textures";
import { Fabric, useFabrics } from "./Wardrobe";

/* ------------------------------------------------------------------
   Dress-up: a mannequin in front of the mirror, wearing whatever is
   picked from these lists. `soft` feeds the soft-boy meter.
------------------------------------------------------------------- */
type TopKind = "knit" | "cardigan" | "tee" | "shirt" | "hoodie";
export const TOPS: { name: string; color: string; fabric: Fabric; kind: TopKind; sleeve: "long" | "short"; soft: number }[] = [
  { name: "Cream cable knit", color: "#ece3d2", fabric: "knit", kind: "knit", sleeve: "long", soft: 10 },
  { name: "Sage cardigan", color: "#a8b598", fabric: "knit", kind: "cardigan", sleeve: "long", soft: 10 },
  { name: "Breton stripe tee", color: "#f4f1ea", fabric: "stripe", kind: "tee", sleeve: "short", soft: 8 },
  { name: "Lilac oxford shirt", color: "#cbbfdc", fabric: "linen", kind: "shirt", sleeve: "long", soft: 9 },
  { name: "Mocha hoodie", color: "#8b6c58", fabric: "wool", kind: "hoodie", sleeve: "long", soft: 7 },
  { name: "Baby blue tee", color: "#b9cde2", fabric: "linen", kind: "tee", sleeve: "short", soft: 8 },
];
export const BOTTOMS: { name: string; color: string; fabric: Fabric; fit: "wide" | "straight" | "shorts"; soft: number }[] = [
  { name: "Light wash wide jeans", color: "#93a9c6", fabric: "denim", fit: "wide", soft: 9 },
  { name: "Beige pleated trousers", color: "#d8c8ae", fabric: "wool", fit: "wide", soft: 10 },
  { name: "Black straight slacks", color: "#2a2b30", fabric: "wool", fit: "straight", soft: 6 },
  { name: "Brown corduroys", color: "#7a5a40", fabric: "cord", fit: "straight", soft: 8 },
  { name: "Grey sweat shorts", color: "#a7a9ad", fabric: "wool", fit: "shorts", soft: 5 },
];
export const SHOES: { name: string; color: string; sole: string; h: number; soft: number }[] = [
  { name: "White sneakers", color: "#f4f2ee", sole: "#dcd8cf", h: 0.09, soft: 8 },
  { name: "Brown loafers", color: "#6b4630", sole: "#3a2a20", h: 0.065, soft: 9 },
  { name: "Black boots", color: "#1e1f22", sole: "#111113", h: 0.17, soft: 5 },
  { name: "Grey runners", color: "#a5aab2", sole: "#f2f2f2", h: 0.09, soft: 6 },
  { name: "Cream canvas", color: "#efe6d3", sole: "#fafafa", h: 0.085, soft: 10 },
];
export const ACCS: { name: string; soft: number }[] = [
  { name: "Nothing", soft: 5 },
  { name: "Cream cap", soft: 8 },
  { name: "Bucket hat", soft: 9 },
  { name: "Round glasses", soft: 10 },
  { name: "Sage beanie", soft: 9 },
  { name: "Cap + glasses", soft: 9 },
  { name: "Headphones", soft: 8 },
];

export function softScore(o: { top: number; bottom: number; shoes: number; acc: number }) {
  const s = TOPS[o.top].soft + BOTTOMS[o.bottom].soft + SHOES[o.shoes].soft + ACCS[o.acc].soft;
  return Math.round((s / 40) * 100);
}

const skin = "#e6c3a5";
const C_OAK = "#d6bf9c";
const hair = "#1d1a18";

/** Fabric material: soft sheen so knits and denim read as cloth. */
function Cloth({ color, map }: { color: string; map?: THREE.Texture }) {
  return <meshPhysicalMaterial color={color} map={map} roughness={0.95} sheen={1} sheenRoughness={0.6} sheenColor="#ffffff" />;
}

/** Mannequin in front of the round mirror, facing into the room. */
export function Mannequin({ t }: { t: Tex }) {
  const { outfit } = useRoom();
  const f = useFabrics(t);
  const top = TOPS[outfit.top];
  const bottom = BOTTOMS[outfit.bottom];
  const shoe = SHOES[outfit.shoes];
  const acc = ACCS[outfit.acc].name;
  const tMap = f[top.fabric];
  const bMap = f[bottom.fabric];
  const legH = bottom.fit === "shorts" ? 0.32 : 0.86;
  const hem = bottom.fit === "wide" ? 0.1 : bottom.fit === "straight" ? 0.078 : 0.098;
  const topLen = top.kind === "tee" || top.kind === "shirt" ? 0.5 : 0.56;
  const cap = acc.includes("cap");
  const glasses = acc.includes("glasses");

  return (
    <group position={[3.0, 0, 0.4]} rotation-y={-Math.PI / 2}>
      {/* display plinth */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.34, 0.36, 0.04, 40]} />
        <meshStandardMaterial color={C_OAK} roughness={0.6} />
      </mesh>
      <group position={[0, 0.04, 0]}>
        {/* ---- body ---- */}
        {[-1, 1].map((x) => (
          <mesh key={x} position={[x * 0.095, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.045, 0.84, 14]} />
            <meshStandardMaterial color={skin} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 1.49, 0]}>
          <cylinderGeometry args={[0.042, 0.048, 0.1, 14]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.63, 0]} scale={[0.95, 1.12, 1]} castShadow>
          <sphereGeometry args={[0.1, 28, 20]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        {/* eyes + soft smile */}
        {[-1, 1].map((x) => (
          <mesh key={x} position={[x * 0.034, 1.645, 0.093]}>
            <sphereGeometry args={[0.009, 10, 8]} />
            <meshStandardMaterial color="#201a17" />
          </mesh>
        ))}
        <mesh position={[0, 1.595, 0.094]} rotation-z={Math.PI}>
          <torusGeometry args={[0.02, 0.003, 6, 16, Math.PI]} />
          <meshStandardMaterial color="#b0705e" />
        </mesh>
        {/* fluffy hair with a fringe */}
        {!acc.includes("beanie") && (
          <>
            <mesh position={[0, 1.655, -0.012]} rotation-x={-0.22} scale={[1.04, 0.92, 1.08]}>
              <sphereGeometry args={[0.112, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color={hair} roughness={0.95} />
            </mesh>
            {/* soft fringe swept to one side */}
            <mesh position={[0.012, 1.69, 0.07]} rotation={[0.9, 0, -0.18]} scale={[1.05, 0.42, 0.5]}>
              <sphereGeometry args={[0.09, 20, 12]} />
              <meshStandardMaterial color={hair} roughness={0.95} />
            </mesh>
          </>
        )}
        {/* arms */}
        {[-1, 1].map((x) => (
          <group key={x} position={[x * 0.215, 1.4, 0]} rotation-z={x * 0.1}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.034, 0.5, 14]} />
              <meshStandardMaterial color={skin} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.53, 0.005]} scale={[0.8, 1.1, 1]}>
              <sphereGeometry args={[0.04, 14, 10]} />
              <meshStandardMaterial color={skin} roughness={0.7} />
            </mesh>
            {/* sleeve */}
            <mesh position={[0, top.sleeve === "long" ? -0.24 : -0.08, 0]} castShadow>
              <cylinderGeometry args={top.sleeve === "long" ? [0.06, 0.05, 0.5, 16] : [0.066, 0.062, 0.18, 16]} />
              <Cloth color={top.color} map={tMap} />
            </mesh>
            {top.kind === "knit" && (
              <mesh position={[0, -0.48, 0]}>
                <cylinderGeometry args={[0.048, 0.048, 0.05, 16]} />
                <Cloth color={top.color} map={tMap} />
              </mesh>
            )}
          </group>
        ))}

        {/* ---- top ---- */}
        <group>
          <mesh position={[0, 1.44 - topLen / 2, 0]} scale={[1, 1, 0.62]} castShadow>
            <cylinderGeometry args={[0.2, 0.18, topLen, 28]} />
            <Cloth color={top.color} map={tMap} />
          </mesh>
          <mesh position={[0, 1.4, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.82]}>
            <capsuleGeometry args={[0.075, 0.28, 8, 16]} />
            <Cloth color={top.color} map={tMap} />
          </mesh>
          {top.kind === "knit" && (
            <mesh position={[0, 1.44 - topLen + 0.03, 0]} scale={[1, 1, 0.62]}>
              <cylinderGeometry args={[0.186, 0.186, 0.06, 28]} />
              <Cloth color={top.color} map={tMap} />
            </mesh>
          )}
          {top.kind === "cardigan" && (
            <>
              <mesh position={[0, 1.2, 0.116]}>
                <boxGeometry args={[0.07, 0.42, 0.01]} />
                <meshStandardMaterial color="#f6f3ec" roughness={0.9} />
              </mesh>
              {[1.3, 1.18, 1.06, 0.96].map((y) => (
                <mesh key={y} position={[0.045, y, 0.118]}>
                  <sphereGeometry args={[0.009, 10, 8]} />
                  <meshStandardMaterial color="#6b5a45" />
                </mesh>
              ))}
            </>
          )}
          {top.kind === "shirt" && (
            <>
              {[-1, 1].map((x) => (
                <mesh key={x} position={[x * 0.035, 1.47, 0.06]} rotation={[0.5, 0, x * 0.6]}>
                  <boxGeometry args={[0.06, 0.035, 0.008]} />
                  <meshStandardMaterial color="#f2eef6" roughness={0.9} />
                </mesh>
              ))}
              <mesh position={[0, 1.2, 0.114]}>
                <boxGeometry args={[0.022, 0.44, 0.006]} />
                <Cloth color={top.color} />
              </mesh>
            </>
          )}
          {top.kind === "hoodie" && (
            <>
              <mesh position={[0, 1.47, -0.04]} rotation-x={Math.PI / 2 + 0.3}>
                <torusGeometry args={[0.095, 0.045, 12, 24]} />
                <Cloth color={top.color} map={tMap} />
              </mesh>
              {[-1, 1].map((x) => (
                <mesh key={x} position={[x * 0.03, 1.36, 0.118]}>
                  <cylinderGeometry args={[0.004, 0.004, 0.14, 6]} />
                  <meshStandardMaterial color="#efe7dc" />
                </mesh>
              ))}
              <mesh position={[0, 1.05, 0.112]}>
                <boxGeometry args={[0.22, 0.12, 0.012]} />
                <Cloth color={top.color} map={tMap} />
              </mesh>
            </>
          )}
          {top.kind === "tee" && (
            <mesh position={[0, 1.468, 0.01]} rotation-x={Math.PI / 2} scale={[1, 0.75, 1]}>
              <torusGeometry args={[0.055, 0.01, 8, 24]} />
              <Cloth color={top.color} />
            </mesh>
          )}
        </group>

        {/* ---- bottoms ---- */}
        <mesh position={[0, 0.94, 0]} scale={[1, 1, 0.66]} castShadow>
          <cylinderGeometry args={[0.165, 0.17, 0.16, 24]} />
          <Cloth color={bottom.color} map={bMap} />
        </mesh>
        {[-1, 1].map((x) => (
          <mesh key={x} position={[x * 0.088, 0.93 - legH / 2, 0]} rotation-z={x * (bottom.fit === "wide" ? 0.02 : 0)} castShadow>
            <cylinderGeometry args={[0.088, hem, legH, 18]} />
            <Cloth color={bottom.color} map={bMap} />
          </mesh>
        ))}
        {/* pleats on the trousers */}
        {bottom.name.includes("pleated") &&
          [-1, 1].map((x) => (
            <mesh key={x} position={[x * 0.088, 0.52, hem * 0.95]}>
              <boxGeometry args={[0.004, 0.8, 0.004]} />
              <meshStandardMaterial color="#bfae93" />
            </mesh>
          ))}

        {/* ---- shoes ---- */}
        {[-1, 1].map((x) => (
          <group key={x} position={[x * 0.095, 0, 0.04]}>
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[0.11, 0.03, 0.28]} />
              <meshStandardMaterial color={shoe.sole} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.03 + (shoe.h - 0.03) / 2, -0.005]} scale={[1, 1, 1]} castShadow>
              <boxGeometry args={[0.1, shoe.h - 0.02, 0.265]} />
              <meshStandardMaterial color={shoe.color} roughness={shoe.name.includes("loafers") || shoe.name.includes("boots") ? 0.4 : 0.8} />
            </mesh>
            <mesh position={[0, 0.03 + (shoe.h - 0.03) * 0.6, 0.1]} rotation-x={Math.PI / 2} scale={[1, 1, 0.6]}>
              <cylinderGeometry args={[0.05, 0.05, 0.08, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color={shoe.color} roughness={0.8} />
            </mesh>
            {shoe.name.includes("runners") && (
              <mesh position={[x * 0.051, 0.055, 0]}>
                <boxGeometry args={[0.003, 0.025, 0.12]} />
                <meshStandardMaterial color="#8fb79b" />
              </mesh>
            )}
          </group>
        ))}

        {/* ---- accessories ---- */}
        {cap && (
          <group position={[0, 1.665, 0]}>
            <mesh scale={[1, 0.85, 1.05]}>
              <sphereGeometry args={[0.114, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Cloth color="#e9e1d1" map={f.linen} />
            </mesh>
            <mesh position={[0, 0.005, 0.1]} scale={[1, 1, 0.9]} rotation-x={0.12}>
              <cylinderGeometry args={[0.1, 0.1, 0.012, 24, 1, false, -Math.PI / 2, Math.PI]} />
              <Cloth color="#e9e1d1" map={f.linen} />
            </mesh>
          </group>
        )}
        {acc === "Bucket hat" && (
          <group position={[0, 1.67, 0]}>
            <mesh position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.1, 0.118, 0.1, 28]} />
              <Cloth color="#c9b79a" map={f.cord} />
            </mesh>
            <mesh position={[0, -0.01, 0]}>
              <cylinderGeometry args={[0.12, 0.18, 0.035, 32, 1, true]} />
              <meshPhysicalMaterial color="#c9b79a" map={f.cord} roughness={0.95} side={2} sheen={1} />
            </mesh>
          </group>
        )}
        {acc === "Sage beanie" && (
          <group position={[0, 1.66, 0]}>
            <mesh scale={[1, 1.15, 1.04]}>
              <sphereGeometry args={[0.116, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Cloth color="#a8b598" map={f.knit} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.119, 0.119, 0.05, 28]} />
              <Cloth color="#9aa88b" map={f.knit} />
            </mesh>
          </group>
        )}
        {glasses && (
          <group position={[0, 1.645, 0.1]}>
            {[-1, 1].map((x) => (
              <mesh key={x} position={[x * 0.038, 0, 0]}>
                <torusGeometry args={[0.028, 0.0035, 8, 24]} />
                <meshStandardMaterial color="#3a2c22" metalness={0.3} roughness={0.4} />
              </mesh>
            ))}
            <mesh position={[0, 0.006, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.003, 0.003, 0.02, 6]} />
              <meshStandardMaterial color="#3a2c22" />
            </mesh>
            {[-1, 1].map((x) => (
              <mesh key={x} position={[x * 0.07, 0.004, -0.05]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.003, 0.003, 0.1, 6]} />
                <meshStandardMaterial color="#3a2c22" />
              </mesh>
            ))}
          </group>
        )}
        {acc === "Headphones" && (
          <group position={[0, 1.64, 0]}>
            <mesh rotation-y={Math.PI / 2}>
              <torusGeometry args={[0.125, 0.012, 10, 32, Math.PI]} />
              <meshStandardMaterial color="#ece6dc" roughness={0.5} />
            </mesh>
            {[-1, 1].map((x) => (
              <mesh key={x} position={[x * 0.115, -0.01, 0]} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.045, 0.045, 0.04, 24]} />
                <meshStandardMaterial color="#ece6dc" roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}

