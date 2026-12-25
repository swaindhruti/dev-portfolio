import { clamp01 } from "@/lib/motion/ease";
import { Scene, type Revealed } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

/** Contour lines, job cards that stack as you scroll, and the two moving bands of tools. */
export class CareerScene extends Scene {
  private back = this.el<HTMLCanvasElement>("lines");
  private jobs = this.all(".job");
  private bands = this.all(".band");
  private revealed: Revealed[] = this.all(".rv").map((el) => ({ el }));

  protected tick(t: number) {
    const { calm, phone, ih } = stage;
    this.lines(this.back);
    this.reveal(this.revealed);
    if (!calm && !phone) {
      this.jobs.forEach((job, i) => {
        const next = this.jobs[i + 1];
        if (!next) return;
        const q = clamp01(1 - (next.getBoundingClientRect().top - 40) / job.getBoundingClientRect().height);
        job.style.setProperty("--q", q.toFixed(3));
      });
    }
    this.bands.forEach((band, i) => {
      const r = this.seen(band);
      if (!r) return;
      const half = band.scrollWidth / 2;
      const s = calm ? 0 : this.ease("band" + i, (ih - r.top) * 0.55, 0.09) + t * 0.022;
      const x = i ? -half + (s % half) : -(s % half);
      band.style.setProperty("--x", x.toFixed(1) + "px");
    });
  }
}
