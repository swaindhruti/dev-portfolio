"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { FootScene } from "@/lib/motion/foot-scene";
import { play } from "@/lib/motion/scene";

export function FootMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new FootScene(el)) : undefined;
  }, []);
  return (
    <footer className="foot" ref={root} data-ground="dark">
      {children}
    </footer>
  );
}
