import { clamp01 } from "@/lib/motion/ease";
import { loadMascot, mascotFailed, mascotImage, mascotReady } from "@/lib/motion/mascot-images";
import { context, type Scene } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

/** Where the middle of the glasses sits in each of the 95 head poses, as a share of the figure's box. */
// prettier-ignore
const LC: [number, number][] = [
  [0.4053, 0.2615], [0.4146, 0.2599], [0.4243, 0.2585], [0.4343, 0.2572], [0.4445, 0.2561],
  [0.4552, 0.2552], [0.466, 0.2545], [0.4768, 0.254], [0.4878, 0.2537], [0.4989, 0.2535],
  [0.5099, 0.2537], [0.5209, 0.254], [0.5317, 0.2545], [0.5425, 0.2552], [0.5531, 0.2561],
  [0.5634, 0.2572], [0.5734, 0.2585], [0.5831, 0.2599], [0.5923, 0.2615], [0.4045, 0.277],
  [0.4139, 0.276], [0.4236, 0.2751], [0.4337, 0.2743], [0.4441, 0.2736], [0.4548, 0.2731],
  [0.4656, 0.2726], [0.4766, 0.2723], [0.4877, 0.2721], [0.4989, 0.272], [0.51, 0.2721],
  [0.5211, 0.2723], [0.5321, 0.2726], [0.5429, 0.273], [0.5536, 0.2736], [0.564, 0.2743],
  [0.5741, 0.2751], [0.5838, 0.276], [0.5932, 0.277], [0.4038, 0.2956], [0.4132, 0.2953],
  [0.423, 0.295], [0.4332, 0.2947], [0.4437, 0.2945], [0.4545, 0.2943], [0.4654, 0.2941],
  [0.4765, 0.294], [0.4876, 0.2939], [0.4988, 0.2939], [0.5101, 0.2939], [0.5212, 0.294],
  [0.5323, 0.2941], [0.5432, 0.2942], [0.554, 0.2944], [0.5644, 0.2947], [0.5747, 0.295],
  [0.5845, 0.2953], [0.594, 0.2956], [0.403, 0.3195], [0.4125, 0.3199], [0.4224, 0.3203],
  [0.4327, 0.3206], [0.4433, 0.3208], [0.4541, 0.321], [0.4651, 0.3212], [0.4763, 0.3213],
  [0.4875, 0.3214], [0.4988, 0.3214], [0.5101, 0.3214], [0.5214, 0.3213], [0.5326, 0.3212],
  [0.5435, 0.321], [0.5544, 0.3208], [0.565, 0.3206], [0.5753, 0.3203], [0.5852, 0.3199],
  [0.5947, 0.3195], [0.4022, 0.3469], [0.4119, 0.348], [0.4218, 0.349], [0.4322, 0.3499],
  [0.4428, 0.3506], [0.4537, 0.3513], [0.4649, 0.3518], [0.4761, 0.3521], [0.4874, 0.3523],
  [0.4989, 0.3524], [0.5102, 0.3523], [0.5216, 0.3521], [0.5328, 0.3518], [0.5439, 0.3513],
  [0.5548, 0.3506], [0.5655, 0.3499], [0.5759, 0.349], [0.5858, 0.348], [0.5955, 0.3469],
];

export type Figure = {
  /** The figure's box, in canvas pixels. */
  x: number;
  y: number;
  w: number;
  /** Where the head points, -1 to 1. */
  yaw: number;
  pitch: number;
  zoom: number;
  t: number;
  /** 0 to 1: how far the code in the glasses has faded out. */
  flat: number;
};

type Buffer = [HTMLCanvasElement, CanvasRenderingContext2D];

/**
 * The faceless developer: 95 rendered head poses (19 across, 5 up and down) over a still body,
 * blended so every turn is continuous.
 */
export class Mascot {
  private buffers = new Map<string, HTMLCanvasElement>();
  private drawn = "";
  private lens: [number, number] = [0.4998, 0.2948];

  constructor(private scene: Scene) {
    loadMascot("bs", "h1", "h2", "l0");
  }

  get ready() {
    return mascotReady("bs", "h1", "h2", "l0");
  }

  get failed() {
    return mascotFailed("bs", "h1", "h2", "l0");
  }

  /** The poses looking far up and far down, which the first drawing does without. */
  loadRest() {
    loadMascot("h0", "h3");
    return mascotReady("h0", "h3");
  }

  loadCloseUp() {
    loadMascot("hi", "hl");
  }

  buffer(name: string) {
    return this.buffers.get(name);
  }

  /** A cleared off-screen canvas, reused by name. */
  buf(name: string, w: number, h: number): Buffer {
    let c = this.buffers.get(name);
    if (!c) this.buffers.set(name, (c = document.createElement("canvas")));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const g = context(c);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, w, h);
    return [c, g];
  }

  /** Gives the canvas memory back straight away instead of waiting for garbage collection. */
  destroy() {
    this.buffers.forEach((c) => {
      c.width = 0;
      c.height = 0;
    });
    this.buffers.clear();
  }

  private pose(z: CanvasRenderingContext2D, lens: boolean, xi: number, yi: number, fx: number, fy: number) {
    const w = lens ? 228 : 456;
    const h = lens ? 286 : 572;
    const put = (g: CanvasRenderingContext2D, i: number, j: number, a: number) => {
      if (a < 0.02) return;
      const n = Math.min(4, j) * 19 + Math.min(18, i);
      g.globalAlpha = a;
      if (lens) {
        g.drawImage(mascotImage("l0"), (n % 12) * 228, Math.floor(n / 12) * 286, 228, 286, 0, 0, w, h);
      } else {
        const sheet = mascotImage((["h0", "h1", "h2", "h3"] as const)[Math.floor(n / 24)]);
        g.drawImage(sheet, (n % 6) * 456, Math.floor((n % 24) / 6) * 572, 456, 572, 0, 0, w, h);
      }
      g.globalAlpha = 1;
    };
    const [a, p] = this.buf(lens ? "pa" : "pA", w, h);
    put(p, xi, yi, 1);
    put(p, xi + 1, yi, fx);
    if (fy > 0.02) {
      const [b, q] = this.buf(lens ? "pb" : "pB", w, h);
      put(q, xi, yi + 1, 1);
      put(q, xi + 1, yi + 1, fx);
      p.globalAlpha = fy;
      p.drawImage(b, 0, 0);
      p.globalAlpha = 1;
    }
    if (lens) z.drawImage(a, 102, 0);
    else z.drawImage(a, 5, 0, 446, 560, 209, 0, 446, 560);
  }

  figure(g: CanvasRenderingContext2D, W: number, H: number, o: Figure) {
    const c1 = (v: number) => Math.max(-1, Math.min(1, v || 0));
    const q1 = (v: number) => Math.round(v * 12) / 12;
    const near = o.zoom > 1.25 && mascotReady("hi", "hl");
    // Level poses are all on the first two sheets; looking up or down waits for the others.
    const pitch = c1(o.pitch) * this.scene.ease("rest", mascotReady("h0", "h3") ? 1 : 0, 0.05);
    const X = 9 + c1(o.yaw) * 9;
    const Y = 2 + pitch * 2;
    const xi = Math.min(18, Math.floor(q1(X)));
    const yi = Math.min(4, Math.floor(q1(Y)));
    const fx = q1(X) - xi;
    const fy = q1(Y) - yi;
    const w = o.w;
    const h = w * 0.875;
    const sx = o.x;
    const sy = o.y;
    const a = stage.color("--a");
    const wash = stage.color("--wash");
    const sky = stage.color("--sky");
    const lil = stage.color("--lil");
    const key = (near ? "hi" : [xi, yi, fx, fy].join()) + a;
    const bw = near ? 1740 : 864;
    const bh = near ? 1522 : 756;

    if (this.drawn !== key) {
      this.drawn = key;
      const [, q] = this.buf("body", bw, bh);
      const [m, r] = this.buf("raw", bw, bh);
      q.imageSmoothingQuality = "high";
      if (near) {
        r.drawImage(mascotImage("hi"), 0, 0, bw, bh);
      } else {
        r.drawImage(mascotImage("bs"), 0, 0, bw, bh);
        r.clearRect(209, 0, 446, 560);
        this.pose(r, false, xi, yi, fx, fy);
      }
      q.drawImage(m, 0, 0);
      q.globalCompositeOperation = "color";
      q.globalAlpha = 0.36;
      q.fillStyle = a;
      q.fillRect(0, 0, bw, bh);
      q.globalAlpha = 1;
      q.globalCompositeOperation = "destination-in";
      q.drawImage(m, 0, 0);
      q.globalCompositeOperation = "source-over";

      const [lc, l] = this.buf("lens", near ? 1740 : 432, near ? 1522 : 378);
      if (near) l.drawImage(mascotImage("hl"), 0, 0, 1740, 1522);
      else this.pose(l, true, xi, yi, fx, fy);

      const [, x1] = this.buf("blur", 64, 56);
      x1.imageSmoothingQuality = "high";
      x1.drawImage(m, 2, 2, 60, 52.5);
      x1.globalCompositeOperation = "source-in";
      x1.fillStyle = "#fff";
      x1.fillRect(0, 0, 64, 56);

      const [, x2] = this.buf("lblur", 48, 42);
      x2.imageSmoothingQuality = "high";
      x2.drawImage(lc, 0, 0, 48, 42);
      x2.globalCompositeOperation = "source-in";
      x2.fillStyle = a;
      x2.fillRect(0, 0, 48, 42);

      for (const [name, color] of [
        ["fa", sky],
        ["fb", lil],
      ]) {
        const [, z] = this.buf(name, 432, 378);
        z.drawImage(m, 0, 0, 432, 378);
        z.globalCompositeOperation = "source-in";
        z.fillStyle = color;
        z.fillRect(0, 0, 432, 378);
      }

      const at = (i: number, j: number) => LC[Math.min(4, j) * 19 + Math.min(18, i)];
      const mix = (k: 0 | 1) =>
        (at(xi, yi)[k] * (1 - fx) + at(xi + 1, yi)[k] * fx) * (1 - fy) +
        (at(xi, yi + 1)[k] * (1 - fx) + at(xi + 1, yi + 1)[k] * fx) * fy;
      this.lens = near ? [0.4998, 0.2948] : [mix(0), mix(1)];
    }

    const layer = (name: string) => this.buffers.get(name)!;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    if (o.zoom < 3) {
      g.globalAlpha = 0.9 * clamp01((3 - o.zoom) / 1.5);
      const p = w * 0.035;
      g.drawImage(layer("blur"), sx - p, sy - p, w + 2 * p, h + 2 * p);
      const e = Math.max(2, w / 210);
      g.globalAlpha = 0.85;
      g.drawImage(layer("fa"), sx - e, sy - e * 0.3, w, h);
      g.drawImage(layer("fb"), sx + e, sy, w, h);
      g.globalAlpha = 1;
    }
    g.drawImage(layer("body"), sx, sy, w, h);

    // The specs: a lit pane with code drifting through it.
    const [T, q] = this.buf("pane", 640, 480);
    const gr = q.createLinearGradient(0, 480, 640, 0);
    gr.addColorStop(0, sky);
    gr.addColorStop(0.42, wash);
    gr.addColorStop(0.62, "#fff");
    gr.addColorStop(1, lil);
    q.fillStyle = gr;
    q.fillRect(0, 0, 640, 480);
    const run = stage.calm ? 0 : o.t * 0.012;
    q.fillStyle = stage.color("--deep");
    q.globalAlpha = 0.42 * (1 - o.flat);
    if (o.flat < 1) {
      for (let k = -1; k < 17; k++) {
        const y = k * 30 - (run % 30);
        const id = k + Math.floor(run / 30);
        let x = 40 + ((id * 7) % 4) * 26;
        for (let j = 0; j < 4; j++) {
          const s = Math.abs(Math.sin(id * 12.9 + j * 78.2));
          const l = 24 + s * 110;
          if (s > 0.18) q.fillRect(x, y, l, 9);
          x += l + 14;
        }
      }
    }
    q.globalAlpha = 1;

    const LW = Math.min(1600, Math.round(W));
    const LH = Math.round((LW * H) / W);
    const k = LW / W;
    const [L, z] = this.buf("lit", LW, LH);
    z.imageSmoothingQuality = "high";
    z.drawImage(layer("lens"), sx * k, sy * k, w * k, h * k);
    z.globalCompositeOperation = "source-in";
    z.fillStyle = wash;
    z.fillRect(0, 0, LW, LH);
    z.globalCompositeOperation = "source-atop";
    const pw = w * (near ? 0.262 : 0.312);
    z.drawImage(
      T,
      (sx + w * this.lens[0] - pw / 2) * k,
      (sy + h * this.lens[1] - pw * 0.375) * k,
      pw * k,
      pw * 0.75 * k,
    );
    g.drawImage(L, 0, 0, W, H);
    if (o.zoom < 2.5) {
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.4 + (stage.calm ? 0 : 0.06 * Math.sin(o.t / 900));
      const p = w * 0.012;
      g.drawImage(layer("lblur"), sx - p, sy - p, w + 2 * p, h + 2 * p);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
    }
  }

  /** Where to look: the cursor in any direction, settling on a crisp pose; a slow wander when there is none. */
  look(r: DOMRect, t: number, key = "l"): [number, number] {
    const { mouse } = stage;
    let x: number;
    let y: number;
    if (mouse.on) {
      x = (mouse.x - (r.left + r.width / 2)) / (Math.max(520, innerWidth) * 0.4);
      y = (mouse.y - (r.top + r.height * 0.38)) / (Math.max(500, stage.ih) * 0.42);
    } else if (stage.calm) {
      x = 0.55;
      y = 0;
    } else {
      x = Math.sin(t / 2600) * 0.7;
      y = Math.sin(t / 1900 + 1) * 0.55;
    }
    const c = (v: number) => Math.max(-1, Math.min(1, v));
    return [
      this.scene.ease(key + "x", Math.round(c(x) * 9) / 9, 0.085),
      this.scene.ease(key + "y", Math.round(c(y) * 2) / 2, 0.075),
    ];
  }
}
