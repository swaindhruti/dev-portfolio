/** The mascot at 26 by 26 pixels. H hair, F face, G frames, L lenses, N neck, C headphones, S shirt. */
const rows = [
  "..........................",
  "..........................",
  "...........HHHH.HH........",
  "........HH.HHHHHHHHH......",
  ".......HHHHHHHHHHHHHH.....",
  "......HHHHHHHHHHHHHHHH....",
  "......HHHHHHHHHHHHHHHH....",
  "......HHHHHHHHHHHHHHHH....",
  "......HHHHFHHHHFFHHHHH....",
  "......HHFFFFHFFFFFFFHH....",
  "....GGGGGGGGGFFGGGGGGGGG..",
  "....GLLLLLLLGGGGLLLLLLLG..",
  "....GLLLLLLLGFFGLLLLLLLG..",
  "....GLLLLLLLGFFGLLLLLLLG..",
  "....GGGGGGGGGFFGGGGGGGGG..",
  "......FFFFFFFFFFFFFFFF....",
  ".......FFFFFFFFFFFFFF.....",
  "........FFFFFFFFFFFF......",
  ".........FFFFFFFFFF.......",
  "........C.NNNNNNNN.C......",
  ".......CC.NNNNNNNN.CC.....",
  ".....SCCCCNNNNNNNNCCCCS...",
  "...SSSCCCCSNNNNNNSCCCCSSS.",
  "..SSSSCCCCSSSSSSSSCCCCSSSS",
  ".SSSSSSCCSSSSSSSSSSCCSSSSS",
  ".SSSSSSSSSSSSSSSSSSSSSSSSS",
];

/** All pixels of one kind as a single path. */
function pixels(kind: string) {
  return rows
    .map((row, y) =>
      [...row.matchAll(new RegExp(`${kind}+`, "g"))]
        .map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)
        .join(""),
    )
    .join("");
}

const parts = ["S", "N", "F", "H", "C", "G", "L"].map((kind) => ({ kind, d: pixels(kind) }));

/** His eyes and head follow `--ex` and `--ey`, whole pixels set by the dock's scene. */
export function PixelFace() {
  const part = (kind: string) => (
    <path className={`px-${kind.toLowerCase()}`} d={parts.find((p) => p.kind === kind)?.d} />
  );
  return (
    <svg className="face-px" viewBox="0 0 26 26" shapeRendering="crispEdges" aria-hidden="true">
      {part("S")}
      {part("N")}
      {part("C")}
      <g className="px-head">
        {part("F")}
        {part("H")}
        {part("G")}
        {/* what shows while he blinks */}
        <path className="px-g" d="M5 11h7v3h-7zM16 11h7v3h-7z" />
        <g className="px-blink">
          {part("L")}
          <path className="px-eye" d="M7 11h2v3h-2zM18 11h2v3h-2z" />
        </g>
      </g>
    </svg>
  );
}
