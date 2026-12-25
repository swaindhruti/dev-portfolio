import { clamp01, hash } from "@/lib/motion/ease";
import { context, fit, Scene } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

/** A sunrise made of the same square pixels that change the projects. */
export class FootScene extends Scene {
  private cv = this.el<HTMLCanvasElement>("field");
  private drawn = "";

  protected tick(t: number) {
    const cv = this.cv;
    const r = this.seen(cv);
    if (!r) return;
    const { calm, ih, phone, mouse } = stage;
    const p = calm ? 1 : this.ease("p", clamp01((ih * 1.05 - r.top) / (r.height * 1.05)), 0.09);
    const step = calm ? 0 : Math.floor(t / 90);
    const key = step + p.toFixed(3);
    if (key === this.drawn && !this.dirty) return;
    this.drawn = key;
    fit(cv, 1);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const n = phone ? 16 : 40;
    const s = W / n;
    const m = Math.ceil(H / s);
    const T = step * 0.028;
    const colors = ["--coal2", "--deep", "--a", "--sky", "--lil", "--soft", "--wash"].map((c) => stage.color(c));
    g.clearRect(0, 0, W, H);
    const mx = mouse.on ? (mouse.x - r.left) / s : -99;
    const my = mouse.on ? (mouse.y - r.top) / s : -99;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const hill =
        0.5 + 0.17 * Math.sin(u * 5.2 + T) + 0.1 * Math.sin(u * 11.3 - T * 1.4) + 0.05 * Math.sin(u * 23 + T * 2.1);
      const top = 1 - (hill + 0.12) * p;
      for (let j = 0; j < m; j++) {
        const near = Math.max(0, 1 - Math.hypot(i + 0.5 - mx, j + 0.5 - my) / 4.6);
        const v = ((j + 0.5) / m - top) / 0.78 + near * 0.3;
        if (v <= -0.06) continue;
        const f = v * 6.6 + (hash(i, j) - 0.5) * 1.25 + 0.22 * Math.sin(T * 6 + hash(j, i) * 6.3);
        const k = Math.floor(f);
        if (k < 0) continue;
        g.fillStyle = colors[Math.min(6, k)];
        g.fillRect(Math.floor(i * s), Math.floor(H - (m - j) * s), Math.ceil(s), Math.ceil(s));
      }
    }
  }
}
