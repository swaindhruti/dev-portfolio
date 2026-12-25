import { Scene, type Revealed } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

/** Contour lines, and post pictures that drift a little slower than the page. */
export class BlogsScene extends Scene {
  private back = this.el<HTMLCanvasElement>("lines");
  private pictures = this.all<SVGElement>(".pic svg");
  private revealed: Revealed[] = this.all(".rv").map((el) => ({ el }));

  protected tick() {
    this.lines(this.back);
    this.reveal(this.revealed);
    if (stage.calm) return;
    for (const svg of this.pictures) {
      const r = svg.parentElement && this.seen(svg.parentElement);
      if (r) svg.style.translate = `0 ${((r.top + r.height / 2 - stage.ih / 2) * -0.06).toFixed(1)}px`;
    }
  }
}
