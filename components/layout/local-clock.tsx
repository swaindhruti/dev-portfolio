"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 20_000);
  return () => clearInterval(timer);
}

/** The time in India. The server cannot know it, so the page arrives saying "India" and then fills it in. */
export function LocalClock() {
  const clock = useSyncExternalStore(
    subscribe,
    () => `${format.format(new Date())} where I am`,
    () => "India",
  );
  return <span>{clock}</span>;
}
