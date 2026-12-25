"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import type { PageHref } from "@/data/links";
import { changePage } from "@/lib/motion/page-change";

/**
 * A link to another page of the site, with the pixel wipe on the way out. `onNavigate` only fires for
 * same-tab navigation, so new tabs and modified clicks behave as usual.
 */
export function PageLink({
  href,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: PageHref }) {
  return (
    <Link
      {...rest}
      href={href}
      onNavigate={(e) => {
        if (changePage(href)) e.preventDefault();
      }}
    />
  );
}
