const glasses = "M3 5.5h7.6v9H3zM15.4 5.5H23v9h-7.6zM10.6 8.4h4.8";

export function Glasses({ width = 26, height = 20 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 20" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2.6" d={glasses} />
    </svg>
  );
}

/** The drone and rover in the landing statement. `spin` parts whirr, `eye` is their camera. */
export function Drone() {
  return (
    <svg className="bot drone" viewBox="0 0 28 16" aria-hidden="true">
      <path d="M5 3h2v4H5zM21 3h2v4h-2zM4 6h20v2H4zM9 5h10v6H9zM7 11h2v3H7zM19 11h2v3h-2zM5 13h4v2H5zM19 13h4v2h-4z" />
      <path className="spin" d="M1 1h10v2H1z" />
      <path className="spin" d="M17 1h10v2H17z" />
      <path className="eye" d="M12 7h4v3h-4z" />
    </svg>
  );
}

export function Rover() {
  return (
    <svg className="bot rover" viewBox="0 0 28 16" aria-hidden="true">
      <path d="M18 4h2v3h-2zM15 0h9v4h-9zM3 6h21v4H3zM1 4h11v2H1z" />
      <path className="eye" d="M20 1h3v2h-3z" />
      {[2, 11, 20].map((x) => (
        <path
          key={x}
          className="spin"
          fillRule="evenodd"
          d={`M${x + 1} 10h4v1h1v4h-1v1h-4v-1h-1v-4h1zM${x + 2} 12v1h1v-1z`}
        />
      ))}
    </svg>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 9h13M10 4l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function Plus() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
