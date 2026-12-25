import { easeOut } from "@/lib/motion/ease";
import { Mascot } from "@/lib/motion/mascot";
import { context, fit, Scene } from "@/lib/motion/scene";
import { stage } from "@/lib/motion/stage";

/** The mascot beside the contact form. */
export class ContactScene extends Scene {
  private mascot = new Mascot(this);
  private cv = this.el<HTMLCanvasElement>("figure");
  private began: number | undefined;

  destroy() {
    super.destroy();
    this.mascot.destroy();
  }

  protected tick(t: number) {
    const r = this.seen(this.cv);
    if (!r || !this.mascot.ready) return;
    const { calm } = stage;
    this.mascot.loadRest();
    if (this.settled(this.cv)) return;
    this.began ??= t;
    const cv = this.cv;
    fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const w = Math.min(H * 1.02, W * 1.62);
    const k = calm ? 1 : easeOut((t - this.began) / 1300);
    const [yaw, pitch] = this.mascot.look(r, t);
    g.clearRect(0, 0, W, H);
    this.mascot.figure(g, W, H, {
      x: (W - w) / 2,
      y: H - w * 0.875 + (1 - k) * H * 0.2,
      w,
      yaw,
      pitch,
      zoom: 1,
      t,
      flat: 0,
    });
  }
}
