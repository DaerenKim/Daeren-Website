import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Mode, useRoom } from "./kit";
import { RIM } from "./Ball";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* Standing in the middle of the room, looking at the desk. */
export const EYE = v(0.4, 0.75, 0.9);
const SCREEN = v(0.95, 0.54, -3.71);
export const START = EYE.clone().addScaledVector(SCREEN.clone().sub(EYE).normalize(), -0.05);

type View = { eye: THREE.Vector3; look: THREE.Vector3; orbit: boolean };

/** How far back to stand so something `w` wide and `h` tall fits on screen. */
function fit(w: number, h: number, cam: THREE.PerspectiveCamera) {
  const vf = THREE.MathUtils.degToRad(cam.fov) / 2;
  const hf = Math.atan(Math.tan(vf) * cam.aspect);
  return Math.max(h / 2 / Math.tan(vf), w / 2 / Math.tan(hf));
}

function viewFor(mode: Mode, cam: THREE.PerspectiveCamera, screen: THREE.Vector3): View {
  switch (mode) {
    case "desk": {
      // sit down: centre screen comfortably framed, side screens around it
      const d = Math.max(0.95, fit(1.3, 0.8, cam));
      return { eye: v(screen.x, screen.y + 0.02, screen.z + d), look: screen.clone(), orbit: false };
    }
    case "enter": {
      // right up to the glass so the page fills the view
      const d = fit(1.1, 0.62, cam) * 0.96;
      return { eye: v(screen.x, screen.y, screen.z + d), look: screen.clone(), orbit: false };
    }
    case "bed":
      return { eye: v(-3.2, -0.12, 1.5), look: v(-1.0, 2.3, 1.5), orbit: true };
    case "shoot":
      return { eye: v(0.75, 0.72, 1.9), look: RIM.clone().add(v(0, 0.05, 0)), orbit: false };
    case "closet": {
      // portrait phones: stand close and let people swipe across, instead of backing into the chair
      const d = cam.aspect < 1 ? 1.85 : Math.min(3.6, Math.max(1.9, fit(3.0, 2.3, cam)));
      return { eye: v(3.4 - d, 0.45, -1.55), look: v(3.4, 0.3, -1.55), orbit: true };
    }
    case "bench": {
      // three-quarter view from the foot of the bench, so the bar and plates read clearly
      const target = v(-2.75, -0.25, -3.15);
      // look in through the open side of the rack, between the posts
      const dir = v(1.0, 0.55, 0.42).normalize();
      const d = Math.max(2.1, fit(1.4, 1.5, cam));
      return { eye: target.clone().addScaledVector(dir, d), look: target, orbit: false };
    }
    case "dress": {
      // mannequin stands at (3.0, floor, 0.4); leave room for the picker panel
      const portrait = cam.aspect < 1;
      if (portrait) {
        // picker covers the lower ~45%, so frame him in the top half
        const d = fit(0.9, 3.5, cam);
        const look = v(3.0, -0.62, 0.4);
        return { eye: v(3.0 - d, -0.45, 0.4), look, orbit: false };
      }
      const d = fit(1.0, 2.1, cam) * 1.12;
      const look = v(3.0, -0.02, 0.78);
      return { eye: v(3.0 - d, 0.03, look.z), look, orbit: false };
    }
    default:
      return { eye: EYE.clone(), look: SCREEN.clone(), orbit: true };
  }
}

/** Wider lens on portrait phones so the room doesn't feel like a keyhole. */
function FovFit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = size.width < size.height ? 88 : size.width < 900 ? 78 : 72;
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Moves the camera between views; in orbit views, dragging turns your head. */
export function CameraRig({ onEntered }: { onEntered: () => void }) {
  const { camera, controls } = useThree();
  const { mode, screen } = useRoom();
  const tw = useRef<{ k: number; p0: THREE.Vector3; q0: THREE.Quaternion; p1: THREE.Vector3; q1: THREE.Quaternion; view: View } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const c = controls as unknown as OrbitControlsImpl | null;
    if (first.current) {
      first.current = false;
      return;
    }
    if (mode === "leave") return;
    const cam = camera as THREE.PerspectiveCamera;
    const scr = new THREE.Vector3();
    if (screen.current) screen.current.getWorldPosition(scr);
    else scr.copy(SCREEN);
    const view = viewFor(mode, cam, scr);
    const dir = view.look.clone().sub(view.eye).normalize();
    // orbit views keep the camera 5cm behind a pivot at the eye
    const p1 = view.orbit ? view.eye.clone().addScaledVector(dir, -0.05) : view.eye.clone();
    const m = new THREE.Matrix4().lookAt(p1, view.look, camera.up);
    const q1 = new THREE.Quaternion().setFromRotationMatrix(m);
    if (c) c.enabled = false;
    tw.current = { k: 0, p0: camera.position.clone(), q0: camera.quaternion.clone(), p1, q1, view };
  }, [mode, camera, controls, screen]);

  useFrame((_, dt) => {
    const t = tw.current;
    if (!t) return;
    t.k = Math.min(1, t.k + dt / (mode === "enter" ? 1.2 : 1.0));
    const e = t.k < 0.5 ? 4 * t.k ** 3 : 1 - (-2 * t.k + 2) ** 3 / 2;
    camera.position.lerpVectors(t.p0, t.p1, e);
    camera.quaternion.slerpQuaternions(t.q0, t.q1, e);
    if (t.k >= 1) {
      tw.current = null;
      const c = controls as unknown as OrbitControlsImpl | null;
      if (t.view.orbit && c) {
        c.target.copy(t.view.eye);
        c.enabled = true;
        c.update();
      }
      if (mode === "enter") onEntered();
    }
  });

  return <FovFit />;
}
