// Stroke-order data for every character in the course.
// (Sourced from hanzi-writer-data, combined into a single JSON file.)

import allData from '../content/strokes/all.json'

type RawStrokeData = { strokes: string[]; medians: number[][][] }

const DATA = allData as Record<string, RawStrokeData>

export interface CharacterStrokes {
  /** Filled outline path for each stroke (in order), in raw coordinates. */
  strokes: string[]
  /** Center line of each stroke (in order), normalized to a padded 1024×1024 space. */
  medians: number[][][]
  /** SVG transform string that maps `strokes` into the same normalized space. */
  transform: string
}

const PAD = 50

/** Fit a character's bounds (in raw coordinates) into a centered 1024×1024 box with padding. */
function computeTransform(medians: number[][][]): { s: number; tx: number; ty: number } {
  // Stroke data uses Y=0 at the bottom; SVG uses Y=0 at the top, so flip Y.
  const pts = medians.flat()
  const minX = Math.min(...pts.map((p) => p[0]))
  const maxX = Math.max(...pts.map((p) => p[0]))
  const minY = Math.min(...pts.map((p) => -p[1]))
  const maxY = Math.max(...pts.map((p) => -p[1]))
  const w = Math.max(1, maxX - minX)
  const h = Math.max(1, maxY - minY)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const s = Math.min((1024 - 2 * PAD) / w, (1024 - 2 * PAD) / h)
  return { s, tx: 512 - cx * s, ty: 512 - cy * s }
}

function normalizeMedians(
  medians: number[][][],
  t: { s: number; tx: number; ty: number },
): number[][][] {
  return medians.map((m) => m.map((p) => [p[0] * t.s + t.tx, -p[1] * t.s + t.ty]))
}

export function getStrokeData(char: string): CharacterStrokes | null {
  const d = DATA[char]
  if (!d) return null
  const t = computeTransform(d.medians)
  return {
    strokes: d.strokes,
    medians: normalizeMedians(d.medians, t),
    transform: `translate(${t.tx.toFixed(1)} ${t.ty.toFixed(1)}) scale(${t.s.toFixed(4)} ${(-t.s).toFixed(4)})`,
  }
}
