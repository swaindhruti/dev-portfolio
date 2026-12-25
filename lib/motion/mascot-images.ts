/**
 * The rendered mascot. Loaded once and shared by the landing and contact pages.
 * The images only work as a set, so raise every `?v=` together when one changes: a browser that mixes
 * old and new files shows a different outfit from one head pose to the next.
 */
const sources = {
  h0: "/images/head0.webp?v=3",
  h1: "/images/head1.webp?v=3",
  h2: "/images/head2.webp?v=3",
  h3: "/images/head3.webp?v=3",
  /** Lens shapes for every head pose. */
  l0: "/images/headl.webp?v=3",
  /** The still body, and its sharp close-up with matching lenses for the zoom. */
  bs: "/images/devb.webp?v=3",
  hi: "/images/devhi.webp?v=3",
  hl: "/images/devhl.webp?v=3",
} as const;

export type MascotImage = keyof typeof sources;

/** What the first drawing needs most; the pages preload these. */
export const mascotPreload = [sources.bs, sources.h1, sources.h2];

type Entry = { img: HTMLImageElement; state: "loading" | "ready" | "failed" };

const entries = new Map<MascotImage, Entry>();

export function loadMascot(...keys: MascotImage[]) {
  for (const key of keys) {
    const known = entries.get(key);
    if (known && known.state !== "failed") continue;
    const entry: Entry = { img: new Image(), state: "loading" };
    entries.set(key, entry);
    entry.img.src = sources[key];
    // decode() finishes the heavy work off the main thread, before the first drawImage.
    entry.img.decode().then(
      () => (entry.state = "ready"),
      () => (entry.state = "failed"),
    );
  }
}

export const mascotReady = (...keys: MascotImage[]) => keys.every((k) => entries.get(k)?.state === "ready");

export const mascotFailed = (...keys: MascotImage[]) => keys.some((k) => entries.get(k)?.state === "failed");

export function mascotImage(key: MascotImage) {
  const entry = entries.get(key);
  if (!entry) throw new Error(`Mascot image ${key} was not loaded`);
  return entry.img;
}
