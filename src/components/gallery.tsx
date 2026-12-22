"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition, type KeyboardEvent, type PointerEvent } from "react";
import type { ProductImage } from "@/db/schema";

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/**
 * Product photos with a jeweler's loupe. A mouse gets it on hover. Touch and
 * keyboard get it from the button: drag, or use the arrow keys, to look around.
 */
export function Gallery({ slug, images }: { slug: string; images: ProductImage[] }) {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const loupe = useRef<HTMLDivElement>(null);
  const spot = useRef({ x: 0.5, y: 0.45 });

  const image = images[active] ?? images[0];

  function look(x: number, y: number) {
    const frame = stage.current;
    const lens = loupe.current;
    if (!frame || !lens) return;
    spot.current = { x: clamp(x), y: clamp(y) };

    const { clientWidth: width, clientHeight: height } = frame;
    // Never magnify past what the photo can show sharply.
    const zoom = Math.min(Math.max((image.width / width) * 1.1, 1.8), 2.8);
    const radius = lens.clientWidth / 2;
    lens.style.left = `${spot.current.x * 100}%`;
    lens.style.top = `${spot.current.y * 100}%`;
    lens.style.backgroundSize = `${width * zoom}px ${height * zoom}px`;
    lens.style.backgroundPosition = `${radius - spot.current.x * width * zoom}px ${
      radius - spot.current.y * height * zoom
    }px`;
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" && !held) return;
    const box = event.currentTarget.getBoundingClientRect();
    // On touch, float the glass above the fingertip so it is not hidden.
    const lift = event.pointerType === "touch" ? 80 : 0;
    look((event.clientX - box.left) / box.width, (event.clientY - lift - box.top) / box.height);
  }

  function steer(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-0.05, 0],
      ArrowRight: [0.05, 0],
      ArrowUp: [0, -0.05],
      ArrowDown: [0, 0.05],
    };
    const move = moves[event.key];
    if (!held || !move) return;
    event.preventDefault();
    look(spot.current.x + move[0], spot.current.y + move[1]);
  }

  return (
    <div className="grid gap-3 lg:max-w-[calc((100svh-10.5rem)*0.8+4.75rem)] lg:grid-cols-[4rem_minmax(0,1fr)]">
      <ViewTransition name={`photo-${slug}`} share="photo" default="none">
        <div
          ref={stage}
          className={`relative aspect-4/5 overflow-hidden bg-sand-200 cut-6 lg:col-start-2 lg:row-start-1 ${
            held ? "touch-none" : ""
          }`}
          onPointerEnter={(event) => {
            if (event.pointerType !== "mouse") return;
            follow(event);
            setHovering(true);
          }}
          onPointerLeave={() => setHovering(false)}
          onPointerDown={follow}
          onPointerMove={follow}
        >
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 52vw, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
          <div
            ref={loupe}
            aria-hidden="true"
            data-on={hovering || held}
            className="loupe"
            style={{ backgroundImage: hovering || held ? `url("${image.src}")` : undefined }}
          />
        </div>
      </ViewTransition>

      <div className="flex items-center justify-between gap-4 lg:contents">
        <ul className="flex gap-2 lg:col-start-1 lg:row-start-1 lg:flex-col" aria-label="Photos">
          {images.map((photo, index) => (
            <li key={photo.src}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className="relative block h-20 w-16 overflow-hidden bg-sand-200 opacity-60 cut-2 transition-opacity hover:opacity-100 aria-pressed:opacity-100"
              >
                <Image src={photo.src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-pressed={held}
          onKeyDown={steer}
          onClick={() => {
            if (!held) look(0.5, 0.45);
            setHeld(!held);
          }}
          className="link min-h-11 lg:col-start-2 lg:justify-self-start"
        >
          {held ? "Put the loupe down" : "Look closer"}
        </button>
      </div>
    </div>
  );
}
