"use client";

import { createContext, use, useState, type ReactNode } from "react";

const FilterContext = createContext<{ value: string; set: (value: string) => void }>({ value: "all", set: () => {} });

/**
 * Holds the chosen filter for a page. Items stay server-rendered and carry `data-tags`; the stylesheet
 * hides the ones that do not match `data-filter`.
 */
export function FilterScope({ children }: { children: ReactNode }) {
  const [value, set] = useState("all");
  return (
    <FilterContext value={{ value, set }}>
      <div data-filter={value}>{children}</div>
    </FilterContext>
  );
}

export function FilterButton({
  id,
  className = "",
  onClass,
  children,
}: {
  id: string;
  className?: string;
  onClass: string;
  children: ReactNode;
}) {
  const { value, set } = use(FilterContext);
  const on = value === id;
  return (
    <button
      type="button"
      className={`${className} ${on ? onClass : ""}`.trim() || undefined}
      aria-pressed={on}
      onClick={() => set(id)}
    >
      {children}
    </button>
  );
}

/** Text that changes while one particular filter is chosen. */
export function FilterText({ when, text, otherwise }: { when: string; text: string; otherwise: string }) {
  return use(FilterContext).value === when ? text : otherwise;
}
