import { DIAL, drawDial, slicePoint } from "@/lib/motion/dial";
import { clamp01, hash, smooth } from "@/lib/motion/ease";
import { context, fit, Scene } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

const WIPE_OUT = 620;

/**
 * Lives in the root layout for the whole visit: the menu that reads the ground behind it, the weighted
 * wheel scroll, and the pixel wipe between pages.
 */
export class DockScene extends Scene {
  readonly order = 0;
  private dock = this.el("dock");
  private orbit = this.el("orbit");
  private dial = this.el<HTMLCanvasElement>("dial");
  private wipe = this.el<HTMLCanvasElement>("wipe");
  /** The dial: how open it is, how lit each slice is, and what was last drawn. */
  private spread = 0;
  private lit = [0, 0, 0, 0];
  private dialDrawn = "";
  private gaze = "";
  private mode: "" | "out" | "in" = "";
  private wipedAt = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private frames = 0;
  /** Wheel scroll: where the page is, where it is heading, and the last position it was put at. */
  private at = 0;
  private goal = 0;
  private put: number | undefined;
  private gliding = false;

  start() {
    addEventListener("wheel", this.wheel, { passive: false });
    super.start();
  }

  destroy() {
    super.destroy();
    removeEventListener("wheel", this.wheel);
    this.timers.forEach(clearTimeout);
    this.wipe.style.display = "none";
  }

  get calm() {
    return stage.calm;
  }

  /** Fills the screen with pixels, then calls `go`. Returns false when there is no wipe to play. */
  leave(go: () => void) {
    if (stage.calm) return false;
    if (this.mode === "out") return true;
    this.mode = "out";
    this.wipedAt = this.last;
    this.timers.forEach(clearTimeout);
    this.timers = [
      setTimeout(go, WIPE_OUT + 20),
      // Never leave the screen covered if the next page does not arrive.
      setTimeout(() => this.uncover(), 8000),
    ];
    return true;
  }

  /** The next page is in place. The landing page opens from the dark by itself, so it skips the way in. */
  arrive(home: boolean) {
    this.gliding = false;
    this.put = undefined;
    if (this.mode !== "out") return;
    this.timers.forEach(clearTimeout);
    if (home) this.mode = "";
    else this.uncover();
  }

  private uncover() {
    if (this.mode !== "out") return;
    this.mode = "in";
    this.wipedAt = this.last;
  }

  protected tick(t: number) {
    this.glide();
    this.drawWipe(t);
    if (!stage.phone) this.dialTick(t);
    // Ten looks a second is plenty: the dock takes half a second to change colour.
    if (this.frames++ % 6 === 0) this.readGround();
  }

  private wheel = (e: WheelEvent) => {
    const target = e.target instanceof Element ? e.target : null;
    if (stage.calm || e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (target?.closest("textarea:focus,.sheet")) return;
    e.preventDefault();
    const page = document.documentElement;
    if (!this.gliding) {
      this.at = this.goal = page.scrollTop;
      this.gliding = true;
    }
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? stage.vh : 1;
    this.goal = Math.max(0, Math.min(page.scrollHeight - page.clientHeight, this.goal + e.deltaY * unit));
  };

  private glide() {
    if (!this.gliding) return;
    const page = document.documentElement;
    // Something else moved the page (keyboard, scrollbar, a link): let it.
    if (this.put !== undefined && Math.abs(page.scrollTop - Math.round(this.put)) > 3) {
      this.gliding = false;
      this.put = undefined;
      return;
    }
    this.at += (this.goal - this.at) * this.follow(0.9);
    if (Math.abs(this.goal - this.at) < 0.4) {
      this.at = this.goal;
      this.gliding = false;
    }
    page.scrollTop = this.at;
    this.put = this.gliding ? this.at : undefined;
  }

  private drawWipe(t: number) {
    const cv = this.wipe;
    const display = this.mode ? "block" : "none";
    if (cv.style.display !== display) cv.style.display = display;
    if (!this.mode) return;
    const out = this.mode === "out";
    const p = clamp01((t - this.wipedAt) / (out ? WIPE_OUT : 900));
    fit(cv, 1);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const n = stage.phone ? 7 : 16;
    const s = W / n;
    const m = Math.ceil(H / s);
    const ink = stage.color("--ink");
    const colors = ["--a", "--sky", "--lil"].map((c) => stage.color(c));
    g.clearRect(0, 0, W, H);
    const q = out ? smooth(p) * 1.24 : 1.24 - smooth(p) * 1.24;
    for (let j = 0; j < m; j++) {
      for (let i = 0; i < n; i++) {
        const d = out ? (m - 1 - j) / m : j / m;
        const v = q - (0.62 * d + 0.36 * hash(i, j));
        if (v <= 0) continue;
        g.fillStyle = v < 0.16 ? colors[Math.floor(hash(j, i) * 3)] : ink;
        g.fillRect(Math.floor(i * s), Math.floor(j * s), Math.ceil(s) + 1, Math.ceil(s) + 1);
      }
    }
    if (!out && p >= 1) this.mode = "";
  }

  /** The pixel dial on larger screens. It only draws while something on it is changing. */
  private dialTick(t: number) {
    const { open, hot, here } = this.orbit.dataset;
    const opening = open === "true";
    const target = opening ? 1 : 0;
    const step = stage.calm ? 1 : this.elapsed / (opening ? 760 : 460);
    this.spread = opening ? Math.min(1, this.spread + step) : Math.max(0, this.spread - step);
    this.lit = this.lit.map((v, i) => {
      const goal = opening && Number(hot) === i ? 1 : 0;
      const next = stage.calm ? goal : v + (goal - v) * this.follow(goal ? 0.82 : 0.76);
      return Math.abs(goal - next) < 0.01 ? goal : next;
    });
    this.look(opening ? Number(hot) : -1);

    // A lit slice twinkles, so it keeps drawing a few times a second.
    const beat = !stage.calm && this.lit.some((v) => v > 0) ? Math.floor(t / 170) : 0;
    const onink = this.orbit.classList.contains("onink");
    const key = [this.spread, target, here, onink, beat, ...this.lit.map((v) => v.toFixed(2))].join();
    if (key === this.dialDrawn && !this.dirty) return;
    this.dialDrawn = key;
    const cv = this.dial;
    const d = fit(cv, 2);
    const g = context(cv);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(d, 0, 0, d, 0, 0);
    drawDial(g, {
      open: this.spread,
      opening,
      lit: this.lit,
      here: Number(here),
      t: stage.calm ? 0 : t,
      text: stage.color(onink ? "--wash" : "--ink"),
      colors: {
        a: stage.color("--a"),
        sky: stage.color("--sky"),
        lil: stage.color("--lil"),
        wash: stage.color("--wash"),
        soft: stage.color("--soft"),
      },
    });
  }

  /** The pixel mascot looks at the slice in hand, or at the cursor wherever it is, a whole pixel at a time. */
  private look(hot: number) {
    let x = 0;
    let y = 0;
    if (hot >= 0) {
      const p = slicePoint(hot, 1);
      x = p.x * 2;
      y = p.y > 0.4 ? 1 : 0;
    } else if (stage.mouse.on) {
      x = Math.max(-2, Math.min(2, ((stage.mouse.x - (stage.W - DIAL.edge)) / stage.W) * 5));
      y = stage.mouse.y > DIAL.edge + DIAL.radius ? 1 : 0;
    }
    const gaze = `${Math.round(x)},${y}`;
    if (gaze === this.gaze) return;
    this.gaze = gaze;
    this.orbit.style.setProperty("--ex", String(Math.round(x)));
    this.orbit.style.setProperty("--ey", String(y));
  }

  /** Light or dark glass, from whichever section is behind the menu. */
  private readGround() {
    const menu = stage.phone ? this.dock : this.orbit;
    const b = menu.getBoundingClientRect();
    // On larger screens, the ground just below the hub.
    const y = stage.phone ? b.top + 30 : b.bottom + 30;
    const x = b.left + b.width / 2;
    let light = false;
    document.querySelectorAll<HTMLElement>("[data-ground]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && r.top <= y && r.bottom >= y && r.left <= x && r.right >= x) light = el.dataset.ground === "light";
    });
    menu.classList.toggle("onink", !light);
  }
}
