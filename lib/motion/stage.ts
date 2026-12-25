/**
 * The one animation loop of the site. Every moving part is a `Ticker`; the stage runs them all from a
 * single requestAnimationFrame, shares one set of window listeners between them, and stops completely
 * when the tab is hidden or nothing is mounted.
 */
export interface Ticker {
  /** Lower runs first. The dock moves the scroll position, so it goes before anything that reads it. */
  readonly order: number;
  frame(now: number): void;
  resize(): void;
  /** Called once if a frame throws, to leave the page readable. */
  fail(): void;
}

class Stage {
  /** Layout width, window height, and the height behind `--vh` (which ignores mobile browser bars). */
  W = 0;
  ih = 0;
  vh = 0;
  phone = false;
  wide = false;
  /** Reduced motion: every part draws its finished state once and stays there. */
  calm = false;
  mouse = { x: 0, y: 300, on: false };

  private tickers: Ticker[] = [];
  private colors = new Map<string, string>();
  private raf = 0;
  private lift: ReturnType<typeof setTimeout> | undefined;
  private queries: MediaQueryList[] = [];

  add(ticker: Ticker) {
    if (!this.tickers.length) this.open();
    this.tickers = [...this.tickers, ticker].sort((a, b) => a.order - b.order);
    ticker.resize();
  }

  remove(ticker: Ticker) {
    if (!this.tickers.includes(ticker)) return;
    this.tickers = this.tickers.filter((t) => t !== ticker);
    if (!this.tickers.length) this.close();
  }

  /** A colour token from globals.css, for example `--ink`. */
  color(name: string) {
    let value = this.colors.get(name);
    if (value === undefined) {
      value = getComputedStyle(document.body).getPropertyValue(name).trim() || "#93a8ff";
      this.colors.set(name, value);
    }
    return value;
  }

  /** The family name next/font generated, for use in a canvas `font` string. */
  font(variable: "--font-handjet" | "--font-hanken") {
    return getComputedStyle(document.body).getPropertyValue(variable).trim() || "sans-serif";
  }

  private open() {
    const tablet = matchMedia("(max-width: 1180px)");
    const phone = matchMedia("(max-width: 820px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.queries = [tablet, phone, reduced];
    this.queries.forEach((q) => q.addEventListener("change", this.measure));
    this.mouse = { x: innerWidth * 0.62, y: 300, on: false };
    addEventListener("resize", this.measure);
    addEventListener("pointermove", this.move, { passive: true });
    addEventListener("pointerdown", this.move, { passive: true });
    document.addEventListener("visibilitychange", this.visibility);
    this.measure();
    this.visibility();
  }

  private close() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.lift);
    this.queries.forEach((q) => q.removeEventListener("change", this.measure));
    removeEventListener("resize", this.measure);
    removeEventListener("pointermove", this.move);
    removeEventListener("pointerdown", this.move);
    document.removeEventListener("visibilitychange", this.visibility);
  }

  private measure = () => {
    const [tablet, phone, reduced] = this.queries;
    this.W = document.documentElement.clientWidth;
    this.ih = innerHeight;
    this.wide = !tablet.matches;
    this.phone = phone.matches;
    this.calm = reduced.matches;
    // Resolve --vh the way the stylesheet does, so canvas maths and layout always agree.
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:0;height:var(--vh)";
    document.body.append(probe);
    this.vh = probe.offsetHeight || Math.max(560, innerHeight);
    probe.remove();
    this.colors.clear();
    this.tickers.forEach((t) => t.resize());
  };

  private move = (e: PointerEvent) => {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    this.mouse.on = true;
    clearTimeout(this.lift);
    // A finger leaves no cursor behind: let go shortly after the last touch.
    if (e.pointerType === "touch") {
      this.lift = setTimeout(() => {
        this.mouse.on = false;
      }, 1600);
    }
  };

  private visibility = () => {
    cancelAnimationFrame(this.raf);
    if (!document.hidden) this.raf = requestAnimationFrame(this.loop);
  };

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    for (const ticker of this.tickers) {
      try {
        ticker.frame(now);
      } catch (error) {
        // One broken canvas must not take the rest of the page with it.
        this.remove(ticker);
        ticker.fail();
        console.error(error);
      }
    }
  };
}

export const stage = new Stage();
