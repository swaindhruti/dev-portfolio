"use client";

import {
  type CSSProperties,
  type PointerEvent,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { PageLink } from "@/components/page-link";
import { PixelFace } from "@/components/layout/pixel-face";
import { pages } from "@/data/links";
import { DIAL, slicePoint, sliceShape } from "@/lib/motion/dial";

const slices = pages.slice(1).map((page, i) => {
  const { x, y } = slicePoint(i, DIAL.label);
  return {
    ...page,
    shape: { clipPath: sliceShape(i), "--i": i } as CSSProperties,
    spot: { left: `${(DIAL.radius + x).toFixed(1)}px`, top: `${(DIAL.edge + y).toFixed(1)}px` },
  };
});

export type DialHandle = { close: () => void };

/**
 * The menu on larger screens: the pixel mascot in the top right corner, and a fan of pages his specs
 * project across it.
 * Pointing at him or tabbing to him opens it; clicking him goes home. The scene draws the pixels from the
 * `data-` values set here.
 */
export function PageDial({ pathname, handle }: { pathname: string; handle: Ref<DialHandle> }) {
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Set once the visitor has found the menu, so it stops introducing itself. */
  const found = useRef(false);
  /** The kind of pointer behind the click that is about to arrive, and whether the menu was open for it. */
  const press = useRef({ touch: false, open: false });

  const show = useCallback(() => {
    clearTimeout(timer.current);
    found.current = true;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
    setHot(-1);
  }, []);
  useImperativeHandle(handle, () => ({ close }), [close]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // On a first visit to the landing page the menu opens by itself for a moment, after the hero has settled.
  useEffect(() => {
    if (location.pathname !== "/") return;
    const quiet = () => found.current || scrollY > innerHeight * 0.3 || innerWidth <= 820;
    const peek = setTimeout(() => {
      if (!quiet()) setOpen(true);
    }, 3400);
    const fold = setTimeout(() => {
      if (!found.current) setOpen(false);
      found.current = true;
    }, 6000);
    return () => {
      clearTimeout(peek);
      clearTimeout(fold);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) hub.current?.focus();
      close();
    };
    const onPress = (e: globalThis.PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) close();
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPress);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPress);
    };
  }, [open, close]);

  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "touch") show();
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(close, 320);
  };
  const here = slices.findIndex((page) => page.href === pathname);
  const atHome = pathname === "/";

  return (
    <nav
      className="orbit onink"
      aria-label="Pages"
      data-el="orbit"
      data-open={open}
      data-hot={hot}
      data-here={here}
      ref={root}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <noscript>
        <style>
          {
            ".orbit .plate{clip-path:none!important;visibility:visible!important}.orbit .slice{visibility:visible!important;pointer-events:auto!important}.orbit .slice b{opacity:1!important}"
          }
        </style>
      </noscript>
      <PageLink
        ref={hub}
        className="hub"
        href="/"
        aria-label="Dhruti, home"
        aria-current={atHome ? "page" : undefined}
        aria-expanded={open}
        onPointerDown={(e) => {
          press.current = { touch: e.pointerType === "touch", open };
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) show();
        }}
        onClick={(e) => {
          // There is no hovering with a finger: the first tap opens the menu, the next one goes home.
          const { touch, open: wasOpen } = press.current;
          press.current = { touch: false, open: false };
          if (!touch || wasOpen) return;
          e.preventDefault();
          show();
        }}
      >
        <PixelFace />
      </PageLink>
      <div className="dial" aria-hidden={!open}>
        <div className="plate" />
        <canvas data-el="dial" aria-hidden="true" />
        {slices.map((page, i) => (
          <PageLink
            key={page.href}
            href={page.href}
            className={hot === i ? "slice hot" : "slice"}
            style={page.shape}
            aria-current={here === i ? "page" : undefined}
            onPointerEnter={() => setHot(i)}
            onPointerLeave={() => setHot((now) => (now === i ? -1 : now))}
            onFocus={() => setHot(i)}
            onBlur={() => setHot((now) => (now === i ? -1 : now))}
          >
            <b style={page.spot}>{page.label}</b>
          </PageLink>
        ))}
        <span className="hub-tip" aria-hidden="true">
          {atHome ? "Back to top" : "Home"}
        </span>
      </div>
    </nav>
  );
}
