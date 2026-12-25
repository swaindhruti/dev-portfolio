"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Glasses } from "@/components/icons";
import { type DialHandle, PageDial } from "@/components/layout/page-dial";
import { PageLink } from "@/components/page-link";
import { pages } from "@/data/links";
import { DockScene } from "@/lib/motion/dock-scene";
import { registerDock } from "@/lib/motion/page-change";

/** The page menu: the mascot and his dial on larger screens, a glass dock with a full-screen sheet on phones. */
export function FolioNav() {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<DockScene>(null);
  const dial = useRef<DialHandle>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    const dock = new DockScene(root.current);
    scene.current = dock;
    const closeMenu = () => {
      setOpen(false);
      dial.current?.close();
    };
    const unregister = registerDock({
      scene: dock,
      closeMenu,
      navigate: (href) => {
        closeMenu();
        router.push(href);
      },
    });
    dock.start();
    addEventListener("popstate", closeMenu);
    return () => {
      removeEventListener("popstate", closeMenu);
      unregister();
      dock.destroy();
      scene.current = null;
    };
  }, [router]);

  useEffect(() => {
    scene.current?.arrive(pathname === "/");
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div ref={root}>
      {open ? (
        <div className="sheet gr" id="menu" data-ground="light">
          {pages.map((page) => (
            <PageLink key={page.href} href={page.href} aria-current={pathname === page.href ? "page" : undefined}>
              {page.label}
            </PageLink>
          ))}
        </div>
      ) : null}
      <canvas className="wipe" data-el="wipe" aria-hidden="true" />
      <PageDial pathname={pathname} handle={dial} />
      <nav className="dock onink" data-el="dock" aria-label="Pages">
        <DockGlass />
        <PageLink className="dock-logo" href="/" aria-label="Dhruti, home">
          <Glasses />
          Dhruti
        </PageLink>
        <button
          type="button"
          className="dock-menu"
          aria-expanded={open}
          aria-controls={open ? "menu" : undefined}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
    </div>
  );
}

/** Real edge refraction where the browser can bend what is behind an element, plain frosted glass elsewhere. */
function DockGlass() {
  const glass = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = glass.current;
    if (!el || !("chrome" in window) || !CSS.supports("backdrop-filter", "url(#dockglass)")) return;
    const observer = new ResizeObserver(() => setWidth(Math.max(200, el.offsetWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {width ? (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id="dockglass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage
              href={lensMap(width)}
              x="0"
              y="0"
              width={width}
              height="60"
              preserveAspectRatio="none"
              result="m"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="m"
              scale="-64"
              xChannelSelector="R"
              yChannelSelector="B"
              result="d"
            />
            <feGaussianBlur in="d" stdDeviation="2.2" />
          </filter>
        </svg>
      ) : null}
      <span
        className="glass"
        ref={glass}
        style={width ? { backdropFilter: "url(#dockglass) saturate(1.55) brightness(1.04)" } : undefined}
      />
    </>
  );
}

/** A picture of how far each point of the glass shifts what is behind it. */
function lensMap(w: number) {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 60"><defs><linearGradient id="r" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient><linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="${w}" height="60" fill="#000"/><rect width="${w}" height="60" rx="30" fill="url(#r)"/><rect width="${w}" height="60" rx="30" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="11" y="11" width="${w - 22}" height="38" rx="19" fill="#808080" fill-opacity=".94" filter="url(#f)"/></svg>`,
    )
  );
}
