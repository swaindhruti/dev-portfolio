import { stage } from "@/lib/motion/stage";

const EASE = "cubic-bezier(0.32, 0.08, 0.12, 1)";
const OPEN = 720;
const CLOSE = 520;

/**
 * Opens and closes a `<details>` smoothly. The browser shows its content in one jump, so the height of
 * `.fold` is animated instead, and `open` is only taken away once it has closed. A click half way turns
 * the movement round from where it is. Without scripts, or with reduced motion, the row just toggles.
 */
export function unfold(row: HTMLDetailsElement, signal: AbortSignal) {
  const fold = row.querySelector<HTMLElement>(".fold");
  const body = fold?.firstElementChild;
  if (!fold || !body) return;
  let running: Animation[] = [];

  const rest = () => {
    running.forEach((a) => a.cancel());
    running = [];
    fold.style.overflow = "";
    row.classList.remove("closing");
  };

  const move = (opening: boolean) => {
    // Where it is now: closed, open, or somewhere on the way.
    const from = row.open ? fold.getBoundingClientRect().height : 0;
    const { opacity, transform } = row.open ? getComputedStyle(body) : { opacity: "0", transform: "translateY(26px)" };
    rest();
    row.open = true;
    row.classList.toggle("closing", !opening);
    fold.style.overflow = "hidden";
    const full = fold.getBoundingClientRect().height;
    const timing: KeyframeAnimationOptions = { duration: opening ? OPEN : CLOSE, easing: EASE, fill: "forwards" };
    const height = fold.animate({ height: [`${from}px`, `${opening ? full : 0}px`] }, timing);
    const fade = body.animate(
      { opacity: [opacity, opening ? "1" : "0"], transform: [transform, opening ? "none" : "translateY(14px)"] },
      timing,
    );
    running = [height, fade];
    height.onfinish = () => {
      if (!opening) row.open = false;
      rest();
    };
  };

  row.querySelector("summary")?.addEventListener(
    "click",
    (e) => {
      if (stage.calm) return;
      e.preventDefault();
      move(!row.open || row.classList.contains("closing"));
    },
    { signal },
  );
  signal.addEventListener("abort", () => {
    if (row.classList.contains("closing")) row.open = false;
    rest();
  });
}
