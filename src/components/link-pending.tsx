"use client";

import { useLinkStatus } from "next/link";

/** Dims a photo while its product page is on the way, so a tap always gets a response. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 bg-sand-50 transition-opacity duration-200 ${
        pending ? "opacity-45 delay-100" : "opacity-0"
      }`}
    />
  );
}
