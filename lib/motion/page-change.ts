import type { DockScene } from "@/lib/motion/dock-scene";

/** The dock registers here so any link on the site can start the wipe it draws. */
type Dock = { scene: DockScene; navigate: (href: string) => void; closeMenu: () => void };

let dock: Dock | undefined;

export function registerDock(next: Dock) {
  dock = next;
  return () => {
    if (dock === next) dock = undefined;
  };
}

/** Returns true when the wipe (or a scroll to the top) takes over from the link's own navigation. */
export function changePage(href: string) {
  if (!dock) return false;
  const { scene, navigate, closeMenu } = dock;
  if (href === location.pathname) {
    closeMenu();
    scrollTo({ top: 0, behavior: scene.calm ? "auto" : "smooth" });
    return true;
  }
  const wiping = scene.leave(() => navigate(href));
  if (!wiping) closeMenu();
  return wiping;
}
