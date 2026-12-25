import { Scene } from "@/lib/motion/scene";
import { unfold } from "@/lib/motion/unfold";

/** Contour lines in the page head, and rows that open and close smoothly. */
export class WorkScene extends Scene {
  private back = this.el<HTMLCanvasElement>("lines");
  private listeners = new AbortController();

  start() {
    for (const row of this.all<HTMLDetailsElement>(".proj")) unfold(row, this.listeners.signal);
    super.start();
  }

  destroy() {
    super.destroy();
    this.listeners.abort();
  }

  protected tick() {
    this.lines(this.back);
  }
}
