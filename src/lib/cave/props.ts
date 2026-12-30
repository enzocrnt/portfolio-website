import type { Prop } from "./biomes";
import { glow, mix, rgba, TAU, type Ctx, type Rgb } from "./draw";

type DrawProp = (g: Ctx, time: number, color: Rgb) => void;

const FERN_SHADE: Rgb = [8, 20, 12];

export const drawProp: Record<Prop, DrawProp> = {
  crystal(g, t, c) {
    for (const [angle, h, w] of [[-0.5, 70, 13], [-0.1, 110, 17], [0.35, 84, 14], [0.75, 52, 10]]) {
      g.save();
      g.rotate(angle);
      g.beginPath();
      g.moveTo(-w, 0);
      g.lineTo(-w * 0.8, -h);
      g.lineTo(0, -h - 20);
      g.lineTo(w * 0.8, -h);
      g.lineTo(w, 0);
      g.closePath();
      g.fillStyle = rgba(mix(c, [12, 10, 24], 0.55), 0.95);
      g.fill();
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -h - 20);
      g.lineTo(w * 0.8, -h);
      g.lineTo(w, 0);
      g.fillStyle = rgba(c, 0.4 + Math.sin(t + angle * 5) * 0.12);
      g.fill();
      g.restore();
    }
  },

  comb(g, t, c) {
    for (const [x, y] of [[0, 0], [46, 26], [-46, 26], [0, 53], [46, 79], [-46, 79]]) {
      g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i * TAU) / 6) * 28, y + Math.sin((i * TAU) / 6) * 28);
      g.closePath();
      g.fillStyle = rgba(c, 0.16 + Math.max(0, Math.sin(t * 0.8 + x + y)) * 0.3);
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = "#0b0805";
      g.stroke();
    }
  },

  fern(g, t, c) {
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i - 2) * 0.48 + Math.sin(t * 0.9 + i) * 0.07);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(14, -60, 44, -112);
      g.lineWidth = 4;
      g.strokeStyle = rgba(mix(c, FERN_SHADE, 0.55));
      g.stroke();
      g.fillStyle = rgba(mix(c, FERN_SHADE, 0.45));
      for (let k = 1; k < 8; k++) {
        const u = k / 8;
        const x = 28 * u * (1 - u) + 44 * u * u;
        const y = -120 * u * (1 - u) - 112 * u * u;
        g.beginPath();
        g.ellipse(x - 9, y + 2, 13 * (1.1 - u), 4.5, -0.5, 0, TAU);
        g.ellipse(x + 10, y + 4, 13 * (1.1 - u), 4.5, 0.7, 0, TAU);
        g.fill();
      }
      g.restore();
    }
  },

  window(g, _t, c) {
    g.beginPath();
    g.moveTo(-44, 110);
    g.lineTo(-44, -20);
    g.quadraticCurveTo(-44, -80, 0, -110);
    g.quadraticCurveTo(44, -80, 44, -20);
    g.lineTo(44, 110);
    g.closePath();
    g.fillStyle = rgba(c, 0.2);
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = "#060d10";
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, -110);
    g.lineTo(0, 110);
    for (const y of [-10, 50]) {
      g.moveTo(-44, y);
      g.lineTo(44, y);
    }
    g.stroke();
  },

  mushroom(g, t, c) {
    for (const [x, h, w] of [[0, 62, 34], [40, 36, 22], [-36, 28, 18]]) {
      g.fillStyle = "#080b12";
      g.beginPath();
      g.moveTo(x - 4, 0);
      g.quadraticCurveTo(x + 4, -h / 2, x - 3, -h);
      g.lineTo(x + 5, -h);
      g.quadraticCurveTo(x + 12, -h / 2, x + 7, 0);
      g.fill();
      g.beginPath();
      g.ellipse(x, -h, w, w * 0.62, 0, Math.PI, TAU);
      g.fillStyle = rgba(mix(c, [10, 14, 26], 0.5));
      g.fill();
      g.fillStyle = rgba(c, 0.55 + Math.sin(t + x) * 0.2);
      for (let k = -1; k < 2; k++) {
        g.beginPath();
        g.arc(x + k * w * 0.45, -h - w * 0.22, 3, 0, TAU);
        g.fill();
      }
    }
  },

  lantern(g, t, c) {
    glow(g, 0, 0, 90, c, 0.5 + Math.sin(t * 2.2) * 0.06);
    g.fillStyle = "#0b0a08";
    g.fillRect(-2, -120, 4, 96);
    g.beginPath();
    g.moveTo(-14, -24);
    g.lineTo(14, -24);
    g.lineTo(20, 22);
    g.lineTo(-20, 22);
    g.fill();
    g.fillStyle = rgba(c, 0.9);
    g.beginPath();
    g.ellipse(0, 2, 7, 12, 0, 0, TAU);
    g.fill();
  },
};
