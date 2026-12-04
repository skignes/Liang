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
  /** Filled outline path for each stroke (in order). */
  strokes: string[]
  /** Center line of each stroke (in order), as polylines. */
  medians: number[][][]
}

export function getStrokeData(char: string): CharacterStrokes | null {
  const d = DATA[char]
  return d ? { strokes: d.strokes, medians: d.medians } : null
}
