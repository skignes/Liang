import type { Exercise, Unit, VocabItem } from '../types'

let seq = 0
const eid = (): string => `cp${++seq}`

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function uniqueBy(vocab: VocabItem[], extract: (v: VocabItem) => string): VocabItem[] {
  const counts = new Map<string, number>()
  for (const v of vocab) counts.set(extract(v), (counts.get(extract(v)) ?? 0) + 1)
  return vocab.filter((v) => (counts.get(extract(v)) ?? 0) === 1)
}

function mcq(
  type: Exercise['type'],
  prompt: string,
  answer: string,
  valuePool: string[],
  audio?: string,
): Exercise {
  const unique = Array.from(new Set(valuePool)).filter((v) => v !== answer)
  const distractors = shuffle(unique).slice(0, 3)
  return {
    id: eid(),
    type,
    prompt,
    answer,
    options: shuffle([...distractors, answer]),
    ...(audio ? { audio } : {}),
  }
}

/**
 * Generate a checkpoint quiz for a unit: a mixed batch of questions drawn
 * only from that unit's vocabulary.
 */
export function generateCheckpoint(unit: Unit, count = 16): Exercise[] {
  const vocab = unit.lessons.flatMap((l) => l.vocabulary)
  const meanings = vocab.map((v) => v.meaning)
  const pinyins = vocab.map((v) => v.pinyin)
  const hanzi = vocab.map((v) => v.hanzi)

  const out: Exercise[] = []
  for (const v of uniqueBy(vocab, (x) => x.meaning)) {
    out.push(mcq('match', v.hanzi, v.meaning, meanings))
  }
  for (const v of uniqueBy(vocab, (x) => x.meaning)) {
    out.push(mcq('reverseMatch', v.meaning, v.hanzi, hanzi))
  }
  for (const v of uniqueBy(vocab, (x) => x.pinyin)) {
    out.push(mcq('pinyin', v.hanzi, v.pinyin, pinyins))
  }
  for (const v of uniqueBy(vocab, (x) => x.pinyin)) {
    out.push(mcq('listen', '', v.hanzi, hanzi, v.hanzi))
  }

  return shuffle(out).slice(0, count)
}
