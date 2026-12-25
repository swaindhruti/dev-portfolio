"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { play } from "@/lib/motion/scene";
import { WorkScene } from "@/lib/motion/work-scene";

export function WorkMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new WorkScene(el)) : undefined;
  }, []);
  return <div ref={root}>{children}</div>;
}
