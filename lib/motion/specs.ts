import { clamp01, hash, smooth } from "@/lib/motion/ease";

type Pen = Pick<CanvasRenderingContext2D, "fillStyle" | "globalAlpha" | "fillRect">;

export type SpecsLook = {
  W: number;
  H: number;
  /** 0 to 1 through the whole change. */
  p: number;
  /** The specs are already on screen, as the laptop's wallpaper, so they skip the way in. */
  worn: boolean;
  /** 1 comes up from below, for the next project; -1 comes down from above, for the one before. */
  from: 1 | -1;
  /** Paints this part of the next picture. `zoom` is above 1 while it is still far away. */
  next: (x: number, y: number, w: number, h: number, zoom: number) => void;
  colors: { ink: string; a: string; sky: string; lil: string; wash: string; soft: string };
};

/** The wallpaper's logo is drawn 150px wide from a 26 unit grid; see `Glasses` in icons.tsx. */
const WORN = 150 / 26;
const ARRIVE = 0.36;
/** Specs around their own middle: how far out each lens sits, its size, and the thickness of the frame. */
const LOGO = { out: 6.2, w: 5, h: 6.4, rim: 2.6 };
/** Wide and slim, like the pair the mascot wears, and close to the shape of the screen. */
const SPECS = { out: 7.3, w: 10.6, h: 7, rim: 0.95 };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const overshoot = (x: number) => {
  const v = clamp01(x) - 1;
  return 1 + 2.2 * v * v * v + 1.2 * v * v;
};

/**
 * From one laptop screen to the next: his specs drop in with their lenses lit, and the view dives through one
 * of them into the next project. The light in the lens breaks up into pixels on the way.
 */
export function drawSpecs(g: Pen, look: SpecsLook) {
  const { W, H, p, worn, from, next, colors } = look;
  const arrive = worn ? 1 : overshoot(p / ARRIVE);
  const s = worn ? smooth(p) : smooth((p - ARRIVE * 0.94) / (1 - ARRIVE * 0.94));
  const u0 = worn ? WORN : 15;
  const u = u0 * Math.exp(Math.log((Math.max(W / SPECS.w, H / SPECS.h) * 1.06) / u0) * Math.pow(s, 1.15));
  // The logo's heavy frames slim down into real ones as they come closer.
  const k = worn ? smooth(s / 0.4) : 1;
  const out = mix(LOGO.out, SPECS.out, k);
  const lw = mix(LOGO.w, SPECS.w, k);
  const lh = mix(LOGO.h, SPECS.h, k);
  const rim = mix(LOGO.rim, SPECS.rim, k);

  // The lens being entered slides to the middle of the screen as it grows.
  const cx = W / 2 + from * out * u0 * (1 - smooth(s * 1.5));
  const cy = H / 2 + from * (1 - arrive) * (H / 2 + 8 * u0);
  const X = (ux: number) => Math.round(cx + (ux - from * out) * u);
  const Y = (uy: number) => Math.round(cy + uy * u);
  /** The part of a box that is on screen, on whole pixels so that neighbours meet exactly. */
  const part = (x0: number, y0: number, x1: number, y1: number) => {
    const x = Math.max(0, X(x0));
    const y = Math.max(0, Y(y0));
    return { x, y, w: Math.min(W, X(x1)) - x, h: Math.min(H, Y(y1)) - y };
  };
  const box = (x0: number, y0: number, x1: number, y1: number) => {
    const { x, y, w, h } = part(x0, y0, x1, y1);
    if (w > 0 && h > 0) g.fillRect(x, y, w, h);
  };
  /** A band around both lenses, from `a` to `b` outside the glass. */
  const frame = (a: number, b: number) => {
    const t = lh / 2;
    for (const c of [-out, out]) {
      const l = c - lw / 2;
      const m = c + lw / 2;
      box(l - b, -t - b, m + b, -t - a);
      box(l - b, t + a, m + b, t + b);
      box(l - b, -t - a, l - a, t + a);
      box(m + a, -t - a, m + b, t + a);
    }
  };

  // The old project steps back.
  g.globalAlpha = 0.5 * (worn ? s : clamp01(arrive));
  g.fillStyle = colors.ink;
  g.fillRect(0, 0, W, H);

  // A line of light around the frame, so it reads on dark pictures too.
  g.globalAlpha = worn ? clamp01(s * 5) : 1;
  g.fillStyle = colors.a;
  frame(rim, rim + 0.28);
  g.globalAlpha = 1;
  g.fillStyle = colors.ink;
  frame(0, rim);
  const inner = out - lw / 2 - rim;
  box(-inner - 0.3, -2.9, inner + 0.3, -2.9 + mix(LOGO.rim, 1.3, k));

  // Through the lenses: the next project, behind a pane of light that lets go pixel by pixel.
  const gone = clamp01((s - 0.12) / 0.62);
  const shades = [colors.sky, colors.soft, colors.wash, colors.wash, colors.lil];
  const nx = 15;
  const ny = 10;
  [-out, out].forEach((c, lens) => {
    const lx = c - lw / 2;
    const ly = -lh / 2;
    const { x, y, w, h } = part(lx, ly, lx + lw, ly + lh);
    if (w <= 0 || h <= 0) return;
    // The logo's lenses are clear until the light comes on.
    if (!worn || gone > 0) next(x, y, w, h, 1 + 0.16 * (1 - s));
    if (gone >= 1) return;
    g.globalAlpha = worn ? clamp01(s * 9) : 1;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const away = Math.hypot(i - nx / 2 + 0.5, j - ny / 2 + 0.5) / 9;
        const noise = hash(i + lens * 40 + 3, j + 11);
        // Clears from the middle outwards.
        const left = 0.62 * away + 0.38 * noise - gone * 1.12;
        if (left <= 0) continue;
        const across = (i / nx + (ny - j) / ny) / 2 + (noise - 0.5) * 0.14;
        // Lines of code, as in the mascot's own lenses.
        const code = j % 3 === 1 && hash(j + 7, Math.floor(i / 3) + lens * 9) > 0.36 && i > 0 && i < nx - 1;
        g.fillStyle = left < 0.1 && gone > 0 ? colors.a : code ? colors.a : shades[Math.max(0, Math.min(4, Math.floor(across * 5)))];
        box(lx + (i * lw) / nx, ly + (j * lh) / ny, lx + ((i + 1) * lw) / nx, ly + ((j + 1) * lh) / ny);
      }
    }
    g.globalAlpha = 1;
  });
}
