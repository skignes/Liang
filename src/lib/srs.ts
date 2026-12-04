import { db, type SrsCard } from '../db/db'
import type { VocabItem } from '../types'

const DAY = 86400000

/**
 * SM-2 inspired scheduler. `quality` is 0–5 where:
 *   0 = again, 3 = hard, 4 = good, 5 = easy
 */
export function schedule(card: SrsCard, quality: number): void {
  let { ease, interval, reps, lapses } = card

  if (quality < 3) {
    reps = 0
    interval = 0
    lapses += 1
  } else {
    reps += 1
    if (reps === 1) interval = 1
    else if (reps === 2) interval = 6
    else interval = Math.round(interval * ease)
    ease = Math.max(
      1.3,
      ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
    )
  }

  const due = Date.now() + interval * DAY
  void db.srs.put({ ...card, ease, interval, reps, lapses, due })
}

/** Add vocabulary to the SRS pool if not already present (due immediately). */
export async function addVocabToSrs(items: VocabItem[]): Promise<void> {
  const ids = items.map((i) => i.id)
  const existing = await db.srs.bulkGet(ids)
  const toAdd: SrsCard[] = []
  items.forEach((item, i) => {
    if (!existing[i]) {
      toAdd.push({
        id: item.id,
        hanzi: item.hanzi,
        pinyin: item.pinyin,
        meaning: item.meaning,
        ease: 2.5,
        interval: 0,
        reps: 0,
        lapses: 0,
        due: Date.now(),
        introducedAt: Date.now(),
      })
    }
  })
  if (toAdd.length) await db.srs.bulkPut(toAdd)
}

export async function dueCards(limit = 20): Promise<SrsCard[]> {
  return db.srs.where('due').belowOrEqual(Date.now()).limit(limit).toArray()
}

/** Mark words as due now so they appear in Review (used for checkpoint misses). */
export async function flagWordsForReview(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  const cards = await db.srs.bulkGet(ids)
  const updates = cards.filter((c): c is SrsCard => Boolean(c)).map((c) => ({
    ...c,
    due: Date.now(),
    interval: 0,
    reps: 0,
  }))
  if (updates.length) await db.srs.bulkPut(updates)
}
