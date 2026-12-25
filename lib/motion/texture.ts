/** The grain and streak tiles that globals.css lays over every surface, for canvases that need to match. */
const sources = { grain: "/images/grain.webp", streak: "/images/streak.webp" };

type Tile = keyof typeof sources;

const images = new Map<Tile, HTMLImageElement>();

/** Null until the picture has arrived, and for good if it never does. */
function tile(name: Tile) {
  let img = images.get(name);
  if (!img) {
    img = new Image();
    img.src = sources[name];
    images.set(name, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

/** How far a layer's animation has moved it right now. */
function drift(el: Element, pseudo: "::before" | "::after") {
  const { e, f } = new DOMMatrixReadOnly(getComputedStyle(el, pseudo).transform);
  return [e, f];
}

/**
 * Lays the texture over whatever is already painted. `from` is the page's own `.grain` or `.dkg` layer and `top`
 * is where that layer starts, in this canvas: the tiles carry on from it, so they meet without a seam.
 */
export function paintTexture(g: CanvasRenderingContext2D, from: Element, top: number) {
  const { width, height } = g.canvas;
  const lay = (name: Tile, x: number, y: number) => {
    const img = tile(name);
    const pattern = img && g.createPattern(img, "repeat");
    if (!pattern) return;
    pattern.setTransform(new DOMMatrix([1, 0, 0, 1, x, y]));
    g.fillStyle = pattern;
    g.fillRect(0, 0, width, height);
  };
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = Number(getComputedStyle(from).opacity);
  // The grain layer starts 128px outside its box, as in globals.css.
  const [gx, gy] = drift(from, "::before");
  lay("grain", gx - 128, top + gy - 128);
  if (from.classList.contains("grain")) {
    const [sx, sy] = drift(from, "::after");
    lay("streak", sx, top + sy);
  }
  g.restore();
}
