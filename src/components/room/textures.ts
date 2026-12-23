import { useMemo } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------
   Canvas textures
------------------------------------------------------------------- */
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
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

/** A mini render of the portfolio hero, shown on the centre monitor. */
function makeSiteTexture() {
  const W = 1024;
  const H = 585;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = (img?: HTMLImageElement) => {
    const display = "'Inter Tight', Inter, Arial, sans-serif";
    const body = "Inter, Arial, sans-serif";
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    // faint grid
    g.strokeStyle = "rgba(15,23,42,0.05)";
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    // nav
    g.fillStyle = "#111318";
    g.beginPath();
    g.arc(56, 42, 18, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `700 13px ${display}`;
    g.textAlign = "center";
    g.fillText("DK", 56, 47);
    g.textAlign = "left";
    g.fillStyle = "#111318";
    g.font = `500 14px ${body}`;
    g.fillText("Daeren Kim", 84, 47);
    // nav pill: space links by their real text width so nothing collides
    g.font = `400 13px ${body}`;
    const links = ["About", "Experience", "Projects", "Skills", "Life", "Contact"];
    const gap = 22;
    const pad = 20;
    const widths = links.map((l) => g.measureText(l).width);
    const pillW = widths.reduce((a, w) => a + w, 0) + gap * (links.length - 1) + pad * 2;
    const pillX = 512 - pillW / 2;
    g.strokeStyle = "#e5e7eb";
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(pillX, 22, pillW, 40, 20);
    g.stroke();
    g.fillStyle = "#6b7280";
    let x = pillX + pad;
    links.forEach((l, i) => {
      g.fillText(l, x, 47);
      x += widths[i] + gap;
    });
    g.fillStyle = "#111318";
    g.beginPath();
    g.roundRect(880, 22, 100, 40, 20);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `600 14px ${body}`;
    g.fillText("Resume ↗", 900, 47);
    // tag line
    g.fillStyle = "#2563eb";
    g.beginPath();
    g.arc(50, 112, 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#6b7280";
    g.font = `500 12px ui-monospace, Menlo, monospace`;
    g.fillText("OPEN TO OPPORTUNITIES   AI & DATA SCIENCE   SINGAPORE", 62, 116);
    // name
    g.fillStyle = "#111318";
    g.font = `800 150px ${display}`;
    g.fillText("Daeren", 40, 270);
    g.fillStyle = "#a1a5ad";
    g.fillText("Kim", 40, 400);
    g.fillStyle = "#2563eb";
    g.beginPath();
    g.arc(338, 385, 18, 0, Math.PI * 2);
    g.fill();
    // subtitle + buttons
    g.fillStyle = "#111318";
    g.font = `400 24px ${body}`;
    g.fillText("I build", 40, 470);
    g.fillStyle = "#2563eb";
    g.fillText("ML systems", 120, 470);
    g.fillStyle = "#6b7280";
    g.font = `400 15px ${body}`;
    g.fillText("NUS Year 3 · Data Science & Computer Science. Shipped production systems", 40, 505);
    g.fillText("at AIA and Shopee. Turning data into insights.", 40, 527);
    g.fillStyle = "#111318";
    g.beginPath();
    g.roundRect(640, 480, 130, 44, 22);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `600 15px ${body}`;
    g.fillText("Get in touch ↗", 656, 508);
    g.strokeStyle = "#111318";
    g.beginPath();
    g.roundRect(784, 480, 96, 44, 22);
    g.stroke();
    g.fillStyle = "#111318";
    g.fillText("Resume", 805, 508);
    // portrait card
    g.save();
    g.shadowColor = "rgba(0,0,0,0.12)";
    g.shadowBlur = 30;
    g.fillStyle = "#f3f4f6";
    g.beginPath();
    g.roundRect(744, 140, 220, 280, 22);
    g.fill();
    g.restore();
    if (img) {
      g.save();
      g.beginPath();
      g.roundRect(744, 140, 220, 280, 22);
      g.clip();
      const s = Math.max(220 / img.width, 280 / img.height);
      g.drawImage(img, 744 + (220 - img.width * s) / 2, 140 + (280 - img.height * s) / 2, img.width * s, img.height * s);
      g.restore();
    }
    g.fillStyle = "#111318";
    g.beginPath();
    g.roundRect(700, 118, 140, 36, 12);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `500 14px ${body}`;
    g.fillText("Hi, I'm Daeren 👋", 714, 141);
    tex.needsUpdate = true;
  };

  draw();
  const img = new Image();
  img.onload = () => {
    const go = () => draw(img);
    if (document.fonts?.ready) document.fonts.ready.then(go);
    else go();
  };
  img.src = `${import.meta.env.BASE_URL}profile.jpg`;
  return tex;
}

export function useTextures() {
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

    const site = makeSiteTexture();

    // basketball: orange leather with black seams
    const ball = canvasTex(256, 128, (g) => {
      g.fillStyle = "#d9692a";
      g.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
        g.fillRect(Math.random() * 256, Math.random() * 128, 1.5, 1.5);
      }
      g.strokeStyle = "#1b1410";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, 64);
      g.lineTo(256, 64);
      [64, 192].forEach((x) => {
        g.moveTo(x, 0);
        g.lineTo(x, 128);
      });
      g.stroke();
      [0, 128].forEach((x0) => {
        g.beginPath();
        for (let y = 0; y <= 128; y += 4) g.lineTo(x0 + 34 + Math.sin((y / 128) * Math.PI) * 26, y);
        g.stroke();
        g.beginPath();
        for (let y = 0; y <= 128; y += 4) g.lineTo(x0 + 94 - Math.sin((y / 128) * Math.PI) * 26, y);
        g.stroke();
      });
    });

    return { screens, site, ball, glowV, glowR, stripe, knit, exit, posters: [posterText, posterHoop, posterPeak] };
  }, []);
}

export type Tex = ReturnType<typeof useTextures>;