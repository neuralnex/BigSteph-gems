/** US ring sizes step up by 0.8128 mm of inside width, starting at 11.63 mm for size 0. */
const SIZE_ZERO_MM = 11.63;
const STEP_MM = 0.8128;

export const RING_MM = { min: 14, max: 22, start: 16.5 };

export function usSizeFromWidth(mm: number) {
  return Math.round(((mm - SIZE_ZERO_MM) / STEP_MM) * 2) / 2;
}

export function widthFromUsSize(size: number) {
  return SIZE_ZERO_MM + STEP_MM * size;
}

/** European sizes are simply the inside circumference in millimeters. */
export function circumference(mm: number) {
  return Math.PI * mm;
}
