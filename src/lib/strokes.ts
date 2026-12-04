// Stroke-order data for the characters used in writing practice.
// Each character's `medians` is the center line of every stroke, in stroke order.
// (Data sourced from hanzi-writer-data, copied locally with ASCII filenames.)

import hao from '../content/strokes/hao.json'
import wo from '../content/strokes/wo.json'
import mai from '../content/strokes/mai.json'
import yi from '../content/strokes/yi.json'
import san from '../content/strokes/san.json'
import qian from '../content/strokes/qian.json'
import tu from '../content/strokes/tu.json'
import de from '../content/strokes/de.json'
import da from '../content/strokes/da.json'
import xiao from '../content/strokes/xiao.json'
import zhong from '../content/strokes/zhong.json'
import xue from '../content/strokes/xue.json'
import you from '../content/strokes/you.json'
import ming from '../content/strokes/ming.json'
import tian from '../content/strokes/tian.json'
import guo from '../content/strokes/guo.json'
import gen from '../content/strokes/gen.json'
import allMedians from '../content/strokes/all.json'

type StrokeData = { strokes: string[]; medians: number[][][] }

const DATA: Record<string, StrokeData> = {
  好: hao,
  我: wo,
  买: mai,
  一: yi,
  三: san,
  钱: qian,
  图: tu,
  的: de,
  大: da,
  小: xiao,
  中: zhong,
  学: xue,
  有: you,
  名: ming,
  天: tian,
  国: guo,
  跟: gen,
}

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
  const pts = medians.flat()
  const minX = Math.min(...pts.map((p) => p[0]))
  const maxX = Math.max(...pts.map((p) => p[0]))
  const minY = Math.min(...pts.map((p) => p[1]))
  const maxY = Math.max(...pts.map((p) => p[1]))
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
  return medians.map((m) => m.map((p) => [p[0] * t.s + t.tx, p[1] * t.s + t.ty]))
}

export function getStrokeData(char: string): CharacterStrokes | null {
  const d = DATA[char]
  if (!d) return null
  const t = computeTransform(d.medians)
  return {
    strokes: d.strokes,
    medians: normalizeMedians(d.medians, t),
    transform: `translate(${t.tx.toFixed(1)} ${t.ty.toFixed(1)}) scale(${t.s.toFixed(4)})`,
  }
}

/** Normalized stroke medians for any character (used for read-only stroke-order views). */
export function getStrokeMedians(char: string): number[][][] {
  const medians = (allMedians as Record<string, number[][][]>)[char]
  if (!medians || medians.length === 0) return []
  const t = computeTransform(medians)
  return normalizeMedians(medians, t)
}
