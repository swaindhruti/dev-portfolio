"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { HomeScene } from "@/lib/motion/home-scene";
import { play } from "@/lib/motion/scene";

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new HomeScene(el)) : undefined;
  }, []);
  return <main ref={root}>{children}</main>;
}
