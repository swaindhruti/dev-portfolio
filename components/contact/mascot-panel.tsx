"use client";

import { useEffect, useRef } from "react";
import { ContactScene } from "@/lib/motion/contact-scene";
import { play } from "@/lib/motion/scene";

export function MascotPanel() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new ContactScene(el)) : undefined;
  }, []);
  return (
    <section className="who1 gr" ref={root} data-ground="dark">
      <canvas
        className="fill"
        data-el="figure"
        role="img"
        aria-label="The faceless developer, turning to follow the cursor"
      />
      <div className="grain" />
    </section>
  );
}
