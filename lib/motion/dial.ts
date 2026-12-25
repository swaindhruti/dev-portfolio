import { clamp01, easeOut, hash } from "@/lib/motion/ease";

/**
 * The page dial, in CSS pixels: a fan around the hub in the top right corner. `edge` is how far the hub's
 * centre sits from both sides of the screen. The same numbers are in globals.css under `.orbit`.
 */
export const DIAL = { radius: 372, inner: 66, hub: 52, label: 258, cell: 12, edge: 80 };

const SLICES = 4;
/** Angles run clockwise with y down. The fan goes from just past straight left to just past straight down. */
const FROM = (192 * Math.PI) / 180;
const turn = (114 * Math.PI) / 180 / SLICES;
/** The first and last slice carry on to the sides of the screen. */
const SPILL = 0.7;

/** Slices run from the top left down. The point `r` out from the hub in the middle of slice `i`; y counts downwards. */
export function slicePoint(i: number, r: number) {
  const angle = FROM - turn * (i + 0.5);
  return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
}

/** A slice as a `clip-path`, for an element that covers the whole dial. */
export function sliceShape(i: number) {
  const { radius, hub, edge } = DIAL;
  const steps = 8;
  const start = i === 0 ? -SPILL : i;
  const end = i === SLICES - 1 ? SLICES + SPILL : i + 1;
  const at = (r: number, k: number) => {
    const angle = FROM - turn * (start + ((end - start) * k) / steps);
    return `${(radius + Math.cos(angle) * r).toFixed(1)}px ${(edge + Math.sin(angle) * r).toFixed(1)}px`;
  };
  const arc = Array.from({ length: steps + 1 }, (_, k) => k);
  return `polygon(${[...arc.map((k) => at(radius, k)), ...arc.reverse().map((k) => at(hub, k))].join(",")})`;
}

export type DialLook = {
  /** 0 closed, 1 open. */
  open: number;
  opening: boolean;
  /** 0 to 1 for each slice: how far the light has filled it. */
  lit: number[];
  /** The slice of the page being viewed, or -1. */
  here: number;
  t: number;
  text: string;
  colors: { a: string; sky: string; lil: string; wash: string; soft: string };
};

type Pen = Pick<CanvasRenderingContext2D, "fillStyle" | "globalAlpha" | "fillRect">;

/** Everything on the dial that is made of pixels. The hub's centre is `radius` from the canvas's left and `edge` from its top. */
export function drawDial(g: Pen, look: DialLook) {
  const { radius: R, inner, cell, edge } = DIAL;
  const { open, opening, lit, here, t, colors } = look;
  const sparks = [colors.a, colors.sky, colors.lil, colors.wash];
  const n = Math.floor(R / cell);
  const side = Math.ceil(edge / cell);
  const wave = 150;
  const front = inner + (R - inner + wave) * open;

  for (let j = -side; j < n; j++) {
    for (let i = -n; i < side; i++) {
      const x = (i + 0.5) * cell;
      const y = (j + 0.5) * cell;
      const r = Math.hypot(x, y);
      if (r < inner + 4 || r > R - 9) continue;
      const angle = Math.atan2(y, x);
      const across = (FROM - (angle < -Math.PI / 4 ? angle + 2 * Math.PI : angle)) / turn;
      const inside = across > -SPILL && across < SLICES + SPILL;
      const slice = inside ? Math.max(0, Math.min(SLICES - 1, Math.floor(across))) : -1;
      // A hair of glass between slices.
      const line = Math.max(1, Math.min(SLICES - 1, Math.round(across)));
      const gap = Math.abs(across - line) * turn * r;
      const out = (r - inner) / (R - inner);
      const h = hash(i + 60, j + 20);
      const left = R + i * cell;
      const top = edge + j * cell;

      // The beam from his specs: fills the slice from the hub outwards.
      const beam = (lit[slice] ?? 0) * 1.3 - (out * 0.82 + h * 0.4);
      if (beam > 0 && gap > 4.5) {
        const twinkle = hash(i + Math.floor(t / 170), j + 31) > 0.95;
        g.globalAlpha = 1;
        g.fillStyle = beam < 0.13 ? sparks[Math.floor(h * 97) % 4] : twinkle ? colors.soft : colors.a;
        g.fillRect(left, top, cell, cell);
        continue;
      }
      // The ring arrives and leaves as a wave of pixels.
      const behind = front - r;
      if (open > 0 && open < 1 && behind > 0 && behind < wave) {
        if (h > (opening ? behind / wave : 0.25 + behind / (wave * 1.4))) {
          g.globalAlpha = 1;
          g.fillStyle = sparks[Math.floor(h * 97) % 4];
          g.fillRect(left, top, cell, cell);
          continue;
        }
      }
      if (behind < 60) continue;
      // The page you are on keeps a lit rim.
      if (slice >= 0 && slice === here && r > R - 29 && gap > 8) {
        g.globalAlpha = 1;
        g.fillStyle = colors.a;
        g.fillRect(left, top, cell, cell);
      } else if ((i + j) % 2 === 0) {
        g.globalAlpha = 0.2;
        g.fillStyle = look.text;
        g.fillRect(left + cell / 2 - 1, top + cell / 2 - 1, 2.5, 2.5);
      }
    }
  }

  // One pixel per page waits around the closed hub, and rides the wave out when it opens.
  for (let i = 0; i < SLICES; i++) {
    const go = easeOut(clamp01(open * 1.3 - i * 0.06));
    if (go >= 1) continue;
    const { x, y } = slicePoint(i, inner + 6 + (DIAL.label - inner) * go);
    const s = i === here ? 12 : 9;
    g.globalAlpha = (i === here ? 1 : 0.62) * (1 - go);
    g.fillStyle = i === here ? colors.a : look.text;
    g.fillRect(Math.round(R + x - s / 2), Math.round(edge + y - s / 2), s, s);
  }
  g.globalAlpha = 1;
}
