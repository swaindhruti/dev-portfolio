"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CareerScene } from "@/lib/motion/career-scene";
import { play } from "@/lib/motion/scene";

export function CareerMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new CareerScene(el)) : undefined;
  }, []);
  return <div ref={root}>{children}</div>;
}
