import { clamp01, easeOut, smooth } from "@/lib/motion/ease";
import { Mascot } from "@/lib/motion/mascot";
import { context, fit, Scene, type Revealed } from "@/lib/motion/scene";
import { drawSpecs } from "@/lib/motion/specs";
import { stage } from "@/lib/motion/stage";

const SCREEN_W = 966;
const SCREEN_H = 628;
/** The change is drawn at twice the size, to stay sharp on dense displays. Keep it whole, or seams show between pixels. */
const SCREEN_SCALE = 2;
const CHANGE = 1250;
const FADE = 160;
const LONG_AGO = -1e9;
/** The laptop's `perspective-origin` and `perspective` in globals.css, in its own pixels. */
const CAMERA = { height: 506, depth: 2700 };

/** The landing page: hero and dive into the glasses, about cards, 3D laptop, and the closing figure. */
export class HomeScene extends Scene {
  private mascot = new Mascot(this);

  private hero = this.el("hero");
  private cv = this.el<HTMLCanvasElement>("hero-canvas");
  private line = this.el("hero-line");
  private heroGrain = this.el("hero-grain");
  private words = this.all(".say i").map((el) => ({ el, k: "" }));
  private cards = this.el("cards");
  private cardList = [...this.cards.children] as HTMLElement[];
  private years = this.el<HTMLCanvasElement>("years");
  private orbs = this.el<HTMLCanvasElement>("orbs");
  private seats = this.el<HTMLCanvasElement>("seats");
  private folder = this.el("folder");
  private dig = this.el("dig");
  private mac = this.el("mac");
  private lid = this.el("lid");
  private pix = this.el<HTMLCanvasElement>("pixels");
  private shots = this.all(".view .shot");
  private picks = this.all<HTMLButtonElement>(".pick");
  private articles = this.all(".facts article");
  private hello = this.el("hello");
  private cv2 = this.el<HTMLCanvasElement>("hello-canvas");
  private curtains = [this.el<HTMLCanvasElement>("curtain-dig"), this.el<HTMLCanvasElement>("curtain-hello")];
  /** The texture of the section each curtain belongs to. */
  private grounds = [this.one(".dig .stage > .dkg"), this.one(".hello .clip > .grain")];
  private revealed: Revealed[] = this.all(".rv").map((el) => ({ el }));

  private cell = 0;
  /** When the mascot became ready to draw. */
  private began: number | undefined;
  private trail: [number, number, number][] = [];
  private lastCell = "";
  /** Laptop: how open it is, whether its screen is on, and which project it shows. */
  private open: number | undefined;
  private on: boolean | undefined;
  private project = 0;
  /** What the screen itself shows: a project, or -1 for the wallpaper. During a change that is still the old one. */
  private shown = -1;
  private next = -1;
  private flipAt: number | undefined;
  private clicks = new AbortController();
  private fontsReady = false;

  start() {
    // A page that comes back from hiding still holds its last drawing; begin from the dark opening again.
    delete this.hero.dataset.live;
    this.cv.width = 1;
    this.picks.forEach((b, i) => b.addEventListener("click", () => this.jump(i), { signal: this.clicks.signal }));
    this.showProject();
    void this.loadFonts();
    super.start();
  }

  destroy() {
    super.destroy();
    this.clicks.abort();
    this.mascot.destroy();
  }

  protected onResize() {
    const { W, vh, wide, phone } = stage;
    this.cell = W / (phone ? 6 : 12);
    const scale = wide ? Math.min(0.86, vh / 1430, (W - 580) / 1080) : Math.min((W - 16) / 1190, vh / 1920);
    this.dig.style.setProperty("--ls", scale.toFixed(4));
  }

  protected tick(t: number) {
    this.loadImages();
    this.heroTick(t);
    this.aboutTick(t);
    this.digTick(t);
    this.helloTick(t);
    this.reveal(this.revealed);
    this.curtain(this.curtains[0], "--ink", this.grounds[0]);
    this.curtain(this.curtains[1], "--wash", this.grounds[1]);
  }

  /** After the first drawing: the remaining head poses, then the close-up well before the zoom needs it. */
  private loadImages() {
    if (this.began === undefined) return;
    const rest = this.mascot.loadRest();
    if (rest || scrollY > 0) this.mascot.loadCloseUp();
  }

  /** Canvas text does not trigger or wait for web fonts by itself. */
  private async loadFonts() {
    const faces = [
      document.fonts.load(`500 100px ${stage.font("--font-handjet")}`, "MEET"),
      document.fonts.load(`400 16px ${stage.font("--font-hanken")}`, "Clinqo"),
    ];
    // A font that will not load must not hold the page back: the fallback face takes over.
    const patience = new Promise((done) => setTimeout(done, 3000));
    await Promise.race([Promise.allSettled(faces), patience]);
    this.fontsReady = true;
  }

  private heroTick(t: number) {
    const r = this.seen(this.hero);
    if (!r || r.bottom < 1) return;
    const { calm, phone, vh, mouse } = stage;
    const ok = this.mascot.ready;
    // Without the pictures the opening still plays, with the letters alone.
    if (this.fontsReady && (ok || this.mascot.failed) && this.began === undefined) this.began = t;
    // Arriving part-way down (reload, back button) skips the opening.
    if (this.began === t && -r.top > vh * 0.05) this.began = -1e6;
    const T = calm
      ? 1e6
      : this.began === undefined
        ? -1
        : t - (this.began < 0 ? this.began : Math.max(this.began, 900));
    if (this.began !== undefined && this.settled(this.cv)) return;

    const cv = this.cv;
    const d = fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const p = calm ? 0 : this.ease("hp", clamp01(-r.top / (vh * 1.6)), 0.11);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, W, H);

    const c = this.cell * d;
    const box = cv.getBoundingClientRect();
    const gone = smooth(p / 0.26);
    const n = Math.round(W / c);
    const wash = stage.color("--wash");
    const ink = stage.color("--ink");

    // Cells light up behind the cursor.
    if (mouse.on && !calm) {
      const i = Math.floor(((mouse.x - box.left) * d) / c);
      const j = Math.floor(((mouse.y - box.top) * d) / c);
      const id = i + "," + j;
      if (this.lastCell !== id) {
        this.lastCell = id;
        this.trail.unshift([i, j, t]);
        this.trail.length = Math.min(7, this.trail.length);
      }
    }
    g.fillStyle = stage.color("--a");
    for (const [i, j, s] of this.trail) {
      const k = 1 - (t - s) / 900;
      if (k <= 0) continue;
      g.globalAlpha = 0.42 * k * (1 - gone);
      g.beginPath();
      g.roundRect(i * c + 1, j * c + 1, c - 2, c - 2, c * 0.13);
      g.fill();
    }
    g.globalAlpha = 1;

    // The dive: the figure grows until one lens fills the screen.
    const w0 = phone ? Math.min(W * 1.78, (H * 0.8) / 0.875) : Math.min((H * 0.945) / 0.875, W * 0.86);
    const h0 = w0 * 0.875;
    const lx = 0.5688;
    const ly = 0.2948;
    const Z = Math.max(W / (0.1 * w0), H / (0.0741 * w0)) * 1.45;
    const z = Math.exp(Math.log(Z) * Math.pow(smooth((p - 0.1) / 0.8), 1.25));
    const pan = smooth((p - 0.1) / 0.42);
    const rise = calm ? 0 : (1 - easeOut((T + 200) / 1500)) * H * 0.1;
    const cx0 = (W - w0) / 2 + lx * w0;
    const cy0 = H - h0 + ly * h0 + rise;
    const cx = cx0 + (W / 2 - cx0) * pan;
    const cy = cy0 + (H / 2 - cy0) * pan;
    const w = w0 * z;
    const x = cx - lx * w;
    const y = cy - ly * w * 0.875;
    const flat = smooth((p - 0.5) / 0.2);
    const eye = this.mascot.look(box, t);
    const hold = 1 - smooth(p / 0.1);
    if (ok) this.mascot.figure(g, W, H, { x, y, w, yaw: eye[0] * hold, pitch: eye[1] * hold, zoom: z, t, flat });

    // Letters: one per cell, dark on light and light on him.
    if (gone < 1) {
      const rows: [string, number, number][] = phone
        ? [
            ["MEET", 0, 0],
            ["DHRUTI", 0, Math.round((H * 0.66) / c)],
            ["NANDAN", 0, Math.round((H * 0.66) / c) + 1],
          ]
        : [
            ["MEET", 0, 0],
            ["DHRUTINANDAN", 0, Math.max(3, Math.round((H * 0.735) / c - 0.5))],
          ];
      const font = `500 ${c * 1.16}px ${stage.font("--font-handjet")}, monospace`;
      const put = (q: CanvasRenderingContext2D, color: string) => {
        q.fillStyle = color;
        q.font = font;
        q.textAlign = "center";
        q.textBaseline = "alphabetic";
        const cap = q.measureText("E").actualBoundingBoxAscent;
        let k = 0;
        for (const [word, a, b] of rows) {
          [...word].forEach((ch, i) => {
            const v = calm ? 0 : 1 - easeOut((T - 650 - k * 55) / 800) - smooth(p / 0.17 - i * 0.045);
            k++;
            if (v >= 1 || v <= -1) return;
            q.save();
            q.beginPath();
            q.rect((a + i) * c, b * c, c, c);
            q.clip();
            q.fillText(ch, (a + i + 0.5) * c, (b + 0.5 + v) * c + cap / 2);
            q.restore();
          });
        }
      };
      put(g, ink);
      const body = this.mascot.buffer("body");
      if (ok && body) {
        const [lp, q] = this.mascot.buf("pale", W, H);
        put(q, wash);
        q.globalCompositeOperation = "destination-in";
        q.drawImage(body, x, y, w, w * 0.875);
        g.drawImage(lp, 0, 0);
      }
    }

    // Fine grid with star corners, over everything.
    const ga = 1 - smooth((p - 0.1) / 0.22);
    if (ga > 0) {
      const m = Math.ceil(H / c);
      g.strokeStyle = "#fff";
      g.fillStyle = "#fff";
      g.lineWidth = Math.max(1, d);
      g.globalAlpha = 0.62 * ga;
      g.beginPath();
      for (let i = 1; i < n; i++) {
        g.moveTo(i * c, 0);
        g.lineTo(i * c, H);
      }
      for (let j = 1; j < m; j++) {
        g.moveTo(0, j * c);
        g.lineTo(W, j * c);
      }
      g.stroke();
      g.globalAlpha = 0.95 * ga;
      const s = c * 0.085;
      g.beginPath();
      for (let i = 1; i < n; i++) {
        for (let j = 1; j < m; j++) {
          const X = i * c;
          const Y = j * c;
          g.moveTo(X - s, Y);
          g.quadraticCurveTo(X, Y, X, Y - s);
          g.quadraticCurveTo(X, Y, X + s, Y);
          g.quadraticCurveTo(X, Y, X, Y + s);
          g.quadraticCurveTo(X, Y, X - s, Y);
        }
      }
      g.fill();
      g.globalAlpha = 1;
    }

    // Past the lens, the canvas dissolves into the same textured background that carries on behind About.
    const end = smooth((p - 0.7) / 0.2);
    if (end > 0) {
      g.globalAlpha = end;
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
    }

    if (calm) {
      this.hero.dataset.ground = ok ? "dark" : "light";
      this.line.style.opacity = "1";
      this.line.style.transform = "none";
    } else {
      const q = this.ease("say", clamp01((-r.top - vh * 1.22) / vh), 0.1);
      const count = this.words.length;
      this.words.forEach((word, i) => {
        const v = easeOut((q * (count + 7) - i) / 7);
        const k = v.toFixed(3);
        if (word.k === k) return;
        word.k = k;
        word.el.style.transform = `translateY(${((1 - v) * 112).toFixed(1)}%) rotate(${((1 - v) * 5).toFixed(2)}deg)`;
      });
      this.heroGrain.style.opacity = (1 - end).toFixed(2);
      this.hero.dataset.ground = ok && p < 0.52 ? "dark" : "light";
      this.line.style.opacity = Math.max(0, smooth((T - 1500) / 700) - smooth(p / 0.1)).toFixed(3);
      this.line.style.transform = `translateY(${(1 - easeOut((T - 1500) / 900)) * 24 - p * 160}px)`;
    }

    if (T < 1500) this.opening(g, T, { W, H, x, y, w, ly, ok, ink });
    this.hero.dataset.live = "";
  }

  /** Opening: only the specs are lit, then daylight spreads out of them. */
  private opening(
    g: CanvasRenderingContext2D,
    T: number,
    o: { W: number; H: number; x: number; y: number; w: number; ly: number; ok: boolean; ink: string },
  ) {
    const { W, H, x, y, w } = o;
    const [dark, q] = this.mascot.buf("dark", W, H);
    q.fillStyle = o.ink;
    q.fillRect(0, 0, W, H);
    const lit = this.mascot.buffer("lit");
    const glow = this.mascot.buffer("lblur");
    if (o.ok && lit && glow) {
      const on = T < 0 ? 0 : clamp01((T + 60) / 260) * (Math.sin(T / 24) > -0.2 || T > 330 ? 1 : 0.25);
      q.globalAlpha = on;
      q.drawImage(lit, 0, 0, W, H);
      q.globalCompositeOperation = "lighter";
      q.globalAlpha = on * 0.8;
      q.drawImage(glow, x, y, w, w * 0.875);
      q.globalAlpha = 1;
      q.globalCompositeOperation = "source-over";
    }
    const R = Math.pow(clamp01((T - 520) / 980), 2.1) * Math.hypot(W, H) * 1.05;
    if (R > 0) {
      const X = x + w * 0.5;
      const Y = y + w * 0.875 * o.ly;
      const a = q.createRadialGradient(X, Y, R * 0.55, X, Y, R);
      a.addColorStop(0, "#000");
      a.addColorStop(1, "transparent");
      q.globalCompositeOperation = "destination-out";
      q.fillStyle = a;
      q.beginPath();
      q.arc(X, Y, R, 0, 7);
      q.fill();
      q.globalCompositeOperation = "source-over";
    }
    g.drawImage(dark, 0, 0);
  }

  private aboutTick(t: number) {
    const b = this.seen(this.cards);
    if (!b) return;
    const { calm, phone, vh } = stage;
    const k = calm || phone ? 1 : this.ease("deal", clamp01((vh * 0.98 - b.top) / (vh * 0.86)), 0.12);
    const e = easeOut(k);
    const W = this.cards.clientWidth;
    const turn = [-9, 5, 8, -5];
    this.cardList.forEach((card, i) => {
      const dx = W / 2 - (card.offsetLeft - this.cards.offsetLeft + card.offsetWidth / 2);
      const dy = 250 - (card.offsetTop - this.cards.offsetTop + card.offsetHeight / 2);
      card.style.transform =
        k >= 1
          ? "none"
          : `translate(${(dx * (1 - e)).toFixed(1)}px,${(dy * (1 - e)).toFixed(1)}px) rotate(${(turn[i] * (1 - e)).toFixed(2)}deg)`;
      card.style.zIndex = String(4 - i);
    });
    const f = this.folder.getBoundingClientRect();
    const fold = calm ? 1 : this.ease("fold", smooth((vh * 0.92 - f.top) / (vh * 0.42)));
    this.folder.style.setProperty("--k", fold.toFixed(3));
    if (this.seen(this.years)) this.drawYears();
    if (this.seen(this.orbs)) this.drawOrbs(t);
    if (this.seen(this.seats)) this.drawSeats(t);
  }

  private drawYears() {
    const cv = this.years;
    if (this.settled(cv)) return;
    const d = fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const { vh, calm } = stage;
    const p = calm ? 1 : this.ease("yr", smooth((vh * 0.86 - cv.getBoundingClientRect().top) / (vh * 0.62)), 0.08);
    g.clearRect(0, 0, W, H);
    const x0 = W * 0.42;
    const x1 = W - 32 * d;
    const y0 = H * 0.4;
    const dy = H * 0.185;
    const month = (x1 - x0) / 24;
    g.font = `400 ${16 * d}px ${stage.font("--font-hanken")}, sans-serif`;
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    const jobs: [number, number, string, string][] = [
      [0, 5, "GoUnplan", "--sky"],
      [6, 10, "Scogo AI", "--lil"],
      [12, 24, "Clinqo", "--a"],
    ];
    jobs.forEach(([from, to, name, color], i) => {
      const y = y0 + i * dy;
      const xa = x0 + from * month;
      const shown = clamp01(p * 2 - i * 0.45);
      const len = (to - from) * month * shown;
      g.lineCap = "round";
      g.lineWidth = 1.5 * d;
      g.strokeStyle = stage.color("--line");
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
      if (len > 1) {
        const l = g.createLinearGradient(xa, 0, xa + len, 0);
        l.addColorStop(0, stage.color(color));
        l.addColorStop(1, stage.color("--wash"));
        g.strokeStyle = l;
        g.lineWidth = 9 * d;
        g.beginPath();
        g.moveTo(xa + 4 * d, y);
        g.lineTo(xa + Math.max(5 * d, len - 4 * d), y);
        g.stroke();
      }
      g.globalAlpha = shown;
      g.fillStyle = stage.color("--pale");
      g.fillText(name, Math.min(xa, x1 - 70 * d), y - 14 * d);
      g.globalAlpha = 1;
    });
  }

  /** Twelve entries, four of them lit. */
  private drawOrbs(t: number) {
    const cv = this.orbs;
    if (this.settled(cv)) return;
    const d = fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const r = cv.getBoundingClientRect();
    const { calm, vh, mouse } = stage;
    const p = calm ? 1 : this.ease("orb", smooth((vh * 0.9 - r.top) / (vh * 0.6)), 0.09);
    g.clearRect(0, 0, W, H);
    const ink = stage.color("--ink");
    const a = stage.color("--a");
    const sky = stage.color("--sky");
    const lil = stage.color("--lil");
    const deep = stage.color("--deep");
    const R = Math.min(H * 0.125, W * 0.072);
    const gap = R * 2.22;
    const x0 = W - 34 * d - R - gap * 3;
    const y0 = H * 0.5 - gap;
    const won = [1, 4, 6, 11];
    for (let i = 0; i < 12; i++) {
      const w = won.indexOf(i);
      const k = easeOut(p * 2 - i * 0.08);
      if (k <= 0) continue;
      const cx = x0 + (i % 4) * gap;
      const cy = y0 + Math.floor(i / 4) * gap;
      const hover = mouse.on
        ? Math.max(0, 1 - Math.hypot((mouse.x - r.left) * d - cx, (mouse.y - r.top) * d - cy) / (R * 3))
        : 0;
      const q = R * k * (1 + 0.1 * hover);
      const y = cy + (calm ? 0 : Math.sin(t / 1200 + i * 0.9) * R * 0.05);
      if (w < 0) {
        g.globalAlpha = 0.34 + 0.4 * hover;
        g.strokeStyle = ink;
        g.lineWidth = 1.6 * d;
        g.beginPath();
        g.arc(cx, y, q * 0.96, 0, 7);
        g.stroke();
        g.globalAlpha = 1;
        continue;
      }
      const b = g.createRadialGradient(cx - q * 0.4, y - q * 0.46, q * 0.04, cx, y, q);
      b.addColorStop(0, "#fff");
      b.addColorStop(0.18, w % 2 ? lil : sky);
      b.addColorStop(0.55, w % 2 ? a : deep);
      b.addColorStop(0.88, ink);
      b.addColorStop(1, ink);
      g.fillStyle = b;
      g.beginPath();
      g.arc(cx, y, q, 0, 7);
      g.fill();
      const m = g.createLinearGradient(cx, y + q, cx, y);
      m.addColorStop(0, lil);
      m.addColorStop(0.5, "transparent");
      g.strokeStyle = m;
      g.lineWidth = 2.4 * d;
      g.beginPath();
      g.arc(cx, y, Math.max(0, q - 2.4 * d), 0.25, 2.9);
      g.stroke();
    }
  }

  /** Five hundred seats around a stage. */
  private drawSeats(t: number) {
    const cv = this.seats;
    if (this.settled(cv)) return;
    const d = fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const r = cv.getBoundingClientRect();
    const { calm, vh, mouse } = stage;
    const p = calm ? 1 : this.ease("seat", clamp01((vh * 0.95 - r.top) / (vh * 0.7)), 0.08);
    g.clearRect(0, 0, W, H);
    const cx = W * 0.82;
    const cy = H * 0.95;
    const s = Math.min(W * 0.0076, H * 0.0128);
    let n = 0;
    g.fillStyle = stage.color("--wash");
    for (let k = 0; k < 20 && n < 500; k++) {
      const R = s * (7 + k * 2.75);
      const m = Math.floor((Math.PI * R) / (s * 2.72));
      for (let i = 0; i <= m && n < 500; i++, n++) {
        const on = clamp01(p * 620 - n);
        if (on <= 0) continue;
        const angle = Math.PI + (i / m) * Math.PI;
        const x = cx + Math.cos(angle) * R;
        const y = cy + Math.sin(angle) * R;
        const w = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t / 700 - k * 0.55 + i * 0.09);
        const hover = mouse.on
          ? Math.max(0, 1 - Math.hypot((mouse.x - r.left) * d - x, (mouse.y - r.top) * d - y) / (70 * d))
          : 0;
        g.globalAlpha = on * (0.6 + 0.4 * w);
        g.beginPath();
        g.arc(x, y, s * (0.74 + 0.2 * w + 0.5 * hover) * on, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    g.fillStyle = stage.color("--ink");
    g.beginPath();
    g.arc(cx, cy - s * 1.6, s * 2.4, 0, 7);
    g.fill();
  }

  /** The laptop is a live 3D object: lid angle and camera height are plain functions of the scroll, so there are no steps. */
  private digTick(t: number) {
    const r = this.dig.getBoundingClientRect();
    if (r.bottom < -50 || r.top > stage.ih + 50) return;
    const { calm, vh: h } = stage;
    let o = 1;
    if (!calm) {
      o = this.ease("lid", clamp01((-r.top + h * 0.42) / (h * 1.85)), 0.085);
      const p = clamp01((-r.top - h * 1.38) / (r.height - h * 2 - h * 1.38));
      const i = Math.min(4, Math.floor(p * 5));
      if (i !== this.project) {
        this.project = i;
        if (this.on) this.change(i, t);
        this.showProject();
      }
    }
    if (this.open !== o || this.dirty) {
      this.open = o;
      const e = smooth(o);
      const lid = 13 + 99 * smooth(o * 1.02);
      const up = Math.sin(Math.PI * Math.pow(clamp01(o), 0.86));
      const eye = 26 + 27 * up * (1 - 0.15 * o) - 5 * e;
      const z = 0.9 + 0.1 * e + 0.03 * up;
      const tilt = ((lid - eye) * Math.PI) / 180;
      const rise = 62 + z * 668 * Math.max(0, Math.sin(tilt)) * (1 + 0.16 * Math.max(0, Math.cos(tilt)));
      const y = 42 * Math.log(Math.exp(440 / 42) + Math.exp(rise / 42));
      this.mac.style.transform = `translateY(${y.toFixed(2)}px) scale(${z.toFixed(4)}) rotateX(${(90 - eye).toFixed(3)}deg)`;
      this.lid.style.transform = `rotateX(${(lid - 180).toFixed(3)}deg)`;
      // Which side of the lid the camera sees. `backface-visibility` alone is not enough: the wallpaper and
      // canvas get layers of their own, which Chrome then paints through the back of a half-open lid.
      const { height, depth } = CAMERA;
      this.mac.classList.toggle("shut", depth * Math.sin(tilt) <= (y - height) * Math.cos(tilt));
      const { style } = this.dig;
      style.setProperty("--k", e.toFixed(3));
      style.setProperty("--i", smooth((o - 0.86) / 0.14).toFixed(3));
      style.setProperty("--sp", (0.95 * (1 - smooth((lid - 22) / 95)) + 0.16).toFixed(3));
      style.setProperty("--sd", (0.62 * (1 - smooth((lid - 14) / 62))).toFixed(3));
      style.setProperty("--sx", (-60 + 150 * e).toFixed(1) + "%");
    }
    const on = calm || o > (this.on ? 0.7 : 0.84);
    if (on !== this.on) {
      const first = this.on === undefined;
      this.on = on;
      this.change(on ? this.project : -1, first ? LONG_AGO : t);
      this.showProject();
    }
    this.drawChange(t);
  }

  /** The text on both sides of the laptop. Names fade with their distance from the current one. */
  private showProject() {
    this.picks.forEach((el, i) => {
      const on = i === this.project;
      el.classList.toggle("on", on);
      el.setAttribute("aria-pressed", String(on));
      el.style.setProperty("--d", String(Math.abs(i - this.project)));
      this.articles[i].classList.toggle("on", on);
    });
  }

  /** Puts a project, or the wallpaper (-1), on the laptop's screen for good. */
  private show(id: number) {
    this.shown = id;
    this.shots.forEach((el, i) => el.classList.toggle("on", i === id));
  }

  /** Starts the change to another screen. One that is still running is finished on the spot. */
  private change(to: number, t: number) {
    if (this.flipAt !== undefined) this.show(this.next);
    this.next = to;
    this.flipAt = stage.calm ? LONG_AGO : t;
  }

  /** His specs drop onto the screen, and the view dives through a lens into the next project. */
  private drawChange(t: number) {
    if (this.flipAt === undefined) return;
    const cv = this.pix;
    const W = SCREEN_W * SCREEN_SCALE;
    const H = SCREEN_H * SCREEN_SCALE;
    if (cv.width !== W) {
      cv.width = W;
      cv.height = H;
    }
    const g = context(cv);
    const since = t - this.flipAt;
    if (since >= CHANGE) {
      // The real screen takes over from the drawing, under a short fade.
      if (this.shown !== this.next) this.show(this.next);
      const left = 1 - (since - CHANGE) / FADE;
      cv.style.opacity = Math.max(0, left).toFixed(2);
      if (left > 0) return;
      g.clearRect(0, 0, W, H);
      this.flipAt = undefined;
      return;
    }
    cv.style.opacity = "1";
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.setTransform(SCREEN_SCALE, 0, 0, SCREEN_SCALE, 0, 0);
    g.imageSmoothingQuality = "high";
    const im = this.next >= 0 ? this.shots[this.next].querySelector("img") : null;
    drawSpecs(g, {
      W: SCREEN_W,
      H: SCREEN_H,
      p: since / CHANGE,
      worn: this.shown < 0,
      from: this.next >= this.shown ? 1 : -1,
      next: (x, y, w, h, zoom) => this.paintScreen(g, im, x, y, w, h, zoom),
      colors: {
        ink: stage.color("--ink"),
        a: stage.color("--a"),
        sky: stage.color("--sky"),
        lil: stage.color("--lil"),
        wash: stage.color("--wash"),
        soft: stage.color("--soft"),
      },
    });
  }

  /** Part of the next screen: the wallpaper's colours, and on them the project's window as the page shows it. */
  private paintScreen(
    g: CanvasRenderingContext2D,
    im: HTMLImageElement | null,
    x: number,
    y: number,
    w: number,
    h: number,
    zoom: number,
  ) {
    const wall = g.createLinearGradient(0, SCREEN_H, SCREEN_W, 0);
    wall.addColorStop(0, stage.color("--sky"));
    wall.addColorStop(0.5, stage.color("--wash"));
    wall.addColorStop(1, stage.color("--lil"));
    g.fillStyle = wall;
    g.fillRect(x, y, w, h);
    if (!im?.complete || !im.naturalWidth) return;
    // The sizes of `.view .shot` and `.win` in the stylesheet.
    const side = 20;
    const bar = 30;
    const width = SCREEN_W - side * 2;
    const height = (width * im.naturalHeight) / im.naturalWidth;
    const top = side + (SCREEN_H - side - bar - height) / 2;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(SCREEN_W / 2, SCREEN_H / 2);
    g.scale(zoom, zoom);
    g.translate(-SCREEN_W / 2, -SCREEN_H / 2);
    g.beginPath();
    g.roundRect(side, top, width, bar + height, 12);
    g.clip();
    g.fillStyle = stage.color("--coal2");
    g.fillRect(side, top, width, bar);
    ["--lil", "--a", "--sky"].forEach((name, i) => {
      g.fillStyle = stage.color(name);
      g.beginPath();
      g.arc(side + 22 + i * 18, top + bar / 2, 4.75, 0, 7);
      g.fill();
    });
    g.drawImage(im, side, top + bar, width, height);
    g.restore();
  }

  /** A project name was clicked: scroll to where that project is on screen. */
  private jump(i: number) {
    if (stage.calm) {
      this.change(i, LONG_AGO);
      this.project = i;
      this.showProject();
      return;
    }
    const r = this.dig.getBoundingClientRect();
    const from = stage.vh * 1.38;
    const to = r.height - stage.vh * 2;
    scrollBy({ top: r.top + from + (to - from) * ((i + 0.5) / 5), behavior: "smooth" });
  }

  private helloTick(t: number) {
    const r = this.seen(this.cv2);
    if (!r || !this.mascot.ready) return;
    const { calm, ih, phone } = stage;
    this.began ??= -1e6;
    if (this.settled(this.cv2)) return;
    const cv = this.cv2;
    fit(cv, 1.5);
    const g = context(cv);
    const W = cv.width;
    const H = cv.height;
    const w = H / 0.875;
    const k = calm ? 1 : this.ease("hel", easeOut((ih * 1.05 - r.top) / (ih * 0.95)), 0.1);
    const gaze = this.mascot.look(r, t, "g");
    g.clearRect(0, 0, W, H);
    this.hello.dataset.ground = phone && r.top < ih - 90 ? "dark" : "light";
    this.mascot.figure(g, W, H, {
      x: (W - w) / 2,
      y: H - w * 0.875 + (1 - k) * H * 0.42,
      w,
      yaw: calm ? -0.55 : gaze[0],
      pitch: calm ? 0 : gaze[1],
      zoom: 1,
      t,
      flat: 0,
    });
  }
}
