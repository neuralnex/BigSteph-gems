"use client";

import { useId, useState } from "react";
import { circumference, RING_MM, usSizeFromWidth } from "@/lib/ring-size";

/** Measure a ring you already own, type the width, read off the size. */
export function RingSizeFinder({ onChoose }: { onChoose?: (size: string) => string | null }) {
  const [width, setWidth] = useState(String(RING_MM.start));
  const [reply, setReply] = useState<string | null>(null);
  const id = useId();

  const mm = Number(width.replace(",", "."));
  const isValid = width.trim() !== "" && mm >= RING_MM.min && mm <= RING_MM.max;
  // We stock whole sizes, and a slightly loose ring is easier to live with than a tight one.
  const size = Math.ceil(usSizeFromWidth(mm));

  return (
    <div>
      <p>Take a ring that already fits and measure straight across the inside, from edge to edge.</p>

      <label htmlFor={id} className="mt-6 mb-2 block font-medium">
        Inside width in millimeters
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={width}
        onChange={(event) => {
          setWidth(event.target.value);
          setReply(null);
        }}
        className="field cut-2 max-w-44 text-lg"
      />

      <div className="mt-6" aria-live="polite">
        {isValid ? (
          <>
            <p className="sharp text-5xl text-terracotta-600">US size {size}</p>
            <p className="mt-2 text-muted">European size {Math.round(circumference(mm))}</p>
          </>
        ) : (
          <p className="text-terracotta-700">
            Enter a width between {RING_MM.min} and {RING_MM.max}
          </p>
        )}
      </div>

      {onChoose && isValid ? (
        <button
          type="button"
          className="btn btn-cobalt cut-2 mt-6"
          onClick={() => setReply(onChoose(String(size)))}
        >
          Choose size {size}
        </button>
      ) : null}
      {reply ? (
        <p role="alert" className="mt-4 text-terracotta-700">
          {reply}
        </p>
      ) : null}
    </div>
  );
}
