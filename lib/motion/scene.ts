import { clamp01, easeOut } from "@/lib/motion/ease";
import { stage, type Ticker } from "@/lib/motion/stage";
import { paintTexture } from "@/lib/motion/texture";

/** Something with a `--k` reveal: remembers the value it was last given. */
export type Revealed = { el: HTMLElement; k?: number };

/** Base of every moving part: timing, smoothing and the drawing helpers they share. */
export abstract class Scene implements Ticker {
  readonly order: number = 1;
  /** Counts down after a resize, so still scenes know to draw again. */
  dirty = 6;
  protected last = 0;
  private dt = 0;
  private t0: number | undefined;
  private smoothed: Record<string, number> = {};
  private observer: IntersectionObserver | undefined;
  private finished = new Set<HTMLCanvasElement>();
  /** Every element this scene looked up, to notice when the page has swapped one for a new copy. */
  private held: Element[] = [];
  private checks = 0;
  /** Set by `play`: starts over on the elements that are on the page now. */
  restart: (() => void) | undefined;

  constructor(protected root: HTMLElement) {}

  /** `t` is milliseconds since this scene started. */
  protected abstract tick(t: number): void;

  protected onResize() {}

  /** Milliseconds since the last frame. */
  protected get elapsed() {
    return this.dt;
  }

  start() {
    // Drifting colour, grain and the small robots only run while they are near the screen.
    this.observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)),
      { rootMargin: "80px" },
    );
    const moving = ".gr,.grain,.dkg,.bot";
    if (this.root.matches(moving)) this.observer.observe(this.root);
    this.root.querySelectorAll(moving).forEach((el) => this.observer?.observe(el));
    stage.add(this);
  }

  destroy() {
    stage.remove(this);
    this.observer?.disconnect();
  }

  frame(now: number) {
    if (this.checks++ % 20 === 0 && this.root.isConnected && this.held.some((el) => !el.isConnected)) {
      this.restart?.();
      return;
    }
    this.t0 ??= now;
    const t = now - this.t0;
    this.dt = Math.min(50, t - this.last);
    this.last = t;
    this.tick(t);
    if (this.dirty) this.dirty -= 1;
  }

  resize() {
    this.dirty = 6;
    this.finished.clear();
    this.onResize();
  }

  fail() {
    this.root.classList.add("static");
  }

  protected el<T extends Element = HTMLElement>(name: string): T {
    const found = this.root.querySelector<T>(`[data-el="${name}"]`);
    if (!found) throw new Error(`Missing [data-el="${name}"]`);
    this.held.push(found);
    return found;
  }

  protected one(selector: string): Element {
    const found = this.root.querySelector(selector);
    if (!found) throw new Error(`Missing ${selector}`);
    this.held.push(found);
    return found;
  }

  protected all<T extends Element = HTMLElement>(selector: string): T[] {
    const found = [...this.root.querySelectorAll<T>(selector)];
    this.held.push(...found);
    return found;
  }

  /**
   * With reduced motion a canvas is drawn once per size, whenever it first comes into view.
   * Returns true when that has already happened.
   */
  protected settled(cv: HTMLCanvasElement) {
    if (!stage.calm || stage.mouse.on) return false;
    if (this.finished.has(cv)) return true;
    this.finished.add(cv);
    return false;
  }

  /** Smoothed value: follows the scroll with a little weight. */
  ease(key: string, value: number, speed = 0.13) {
    const old = this.smoothed[key];
    if (old === undefined || stage.calm) return (this.smoothed[key] = value);
    const next = old + (value - old) * (1 - Math.pow(1 - speed, this.dt / 16.7));
    return (this.smoothed[key] = Math.abs(value - next) < 0.0004 ? value : next);
  }

  /** How far something that keeps its own value should move towards its goal this frame. */
  protected follow(keep: number) {
    return 1 - Math.pow(keep, this.dt / 16.7);
  }

  /** The element's box while it is on or near the screen, otherwise null. */
  protected seen(el: Element): DOMRect | null {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > -60 && r.top < stage.ih + 60 ? r : null;
  }

  protected reveal(items: Revealed[]) {
    const h = stage.ih;
    for (const item of items) {
      const r = item.el.getBoundingClientRect();
      const top = r.top - (item.k === undefined ? 0 : (1 - item.k) * 70);
      const goal = stage.calm ? 1 : easeOut((h * 0.98 - top) / (h * 0.3));
      const k = item.k === undefined || stage.calm ? goal : item.k + (goal - item.k) * 0.16;
      if (k !== item.k) {
        item.k = k;
        item.el.style.setProperty("--k", k.toFixed(3));
      }
    }
  }

  /** Stepped columns that grow out of a section's top edge as it arrives, in that section's texture. */
  protected curtain(cv: HTMLCanvasElement, color: string, ground: Element) {
    if (stage.calm) return;
    const r = cv.getBoundingClientRect();
    const h = stage.ih;
    if (r.bottom < -10 || r.top > h) return;
    fit(cv, 1);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const p = clamp01(1 - r.bottom / h);
    const n = stage.phone ? 6 : 12;
    const w = W / n;
    const amp = Math.pow(Math.sin(Math.PI * Math.min(1, p)), 0.8);
    const main = stage.color(color);
    const accent = stage.color("--a");
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const d = 0.5 + 0.5 * Math.sin(i * 1.9 + 0.6 + p * 1.6);
      const b = H * amp * (0.12 + 0.62 * d);
      g.fillStyle = main;
      g.fillRect(Math.floor(i * w), H - b, Math.ceil(w) + 1, b + 2);
      g.fillStyle = accent;
      const e = H * amp * (0.1 + 0.14 * (1 - d));
      g.fillRect(Math.floor(i * w), H - b - e, Math.ceil(w) + 1, e);
    }
    // The canvas overlaps the section by one pixel, which is where the section's own texture begins.
    paintTexture(g, ground, H - 1);
  }

  /** Slow contour lines behind the inner page heads. */
  protected lines(cv: HTMLCanvasElement) {
    if (!this.seen(cv) || this.settled(cv)) return;
    const t = stage.calm ? 400 : this.last;
    const count = 22;
    const start = 0.34;
    const amp = 1.7;
    const d = fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    g.clearRect(0, 0, W, H);
    g.lineWidth = 1.2 * d;
    g.strokeStyle = "#ffffff";
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1);
      const base = H * (start + (1.04 - start) * k);
      g.globalAlpha = 0.75 * (0.25 + 0.75 * k);
      g.beginPath();
      for (let x = -10; x <= W + 16; x += 16 * d) {
        const u = x / d;
        const y =
          base +
          d *
            amp *
            (22 * Math.sin(u * 0.0046 + i * 0.42 + t * 0.00014) + 11 * Math.sin(u * 0.0107 - i * 0.25 - t * 0.0002));
        if (x < 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}

/**
 * Starts a scene and returns its cleanup, ready to be returned from an effect. If the page replaces elements the
 * scene is working on, as live editing does, a new one takes over; the old one would go on moving things nobody sees.
 */
export function play(make: () => Scene) {
  let scene: Scene;
  const begin = () => {
    scene = make();
    scene.restart = () => {
      scene.destroy();
      begin();
    };
    scene.start();
  };
  begin();
  return () => scene.destroy();
}

export function context(cv: HTMLCanvasElement) {
  const g = cv.getContext("2d");
  if (!g) throw new Error("Canvas is not available");
  return g;
}

/** Matches a canvas to its box, never sharper than `max`, and returns the pixel ratio used. */
export function fit(cv: HTMLCanvasElement, max: number) {
  const d = Math.min(devicePixelRatio || 1, max);
  const W = Math.max(1, Math.round(cv.clientWidth * d));
  const H = Math.max(1, Math.round(cv.clientHeight * d));
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  return d;
}
