"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { BlogsScene } from "@/lib/motion/blogs-scene";
import { play } from "@/lib/motion/scene";

export function BlogsMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    return el ? play(() => new BlogsScene(el)) : undefined;
  }, []);
  return <div ref={root}>{children}</div>;
}
