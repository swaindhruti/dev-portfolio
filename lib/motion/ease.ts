export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export const smooth = (x: number) => {
  const v = clamp01(x);
  return v * v * (3 - 2 * v);
};

export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/** A stable pseudo-random number between 0 and 1 for a grid cell. */
export const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
