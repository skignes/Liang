import { useEffect, useState } from 'react'
import { course } from '../content/course'
import { flattenCourse, type FlatLesson } from '../lib/course'
import type { SrsCard } from '../db/db'
import { dueCards, schedule } from '../lib/srs'
import FlashcardDeck, { type Flashcard } from '../components/FlashcardDeck'
import { Button } from '../components/Button'

type Mode = 'list' | 'due' | 'lesson'

export default function ReviewScreen() {
  const [mode, setMode] = useState<Mode>('list')
  const [due, setDue] = useState<SrsCard[]>([])
  const [selected, setSelected] = useState<FlatLesson | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (mode !== 'list') return
    setLoading(true)
    void dueCards(50).then((c) => {
      setDue(c)
      setLoading(false)
    })
  }, [mode])

  if (mode === 'due') {
    const cards: Flashcard[] = due.map((c) => ({
      hanzi: c.hanzi,
      pinyin: c.pinyin,
      meaning: c.meaning,
    }))
    return (
      <FlashcardDeck
        title="Smart review"
        cards={cards}
        onRate={(index, quality) => schedule(due[index], quality)}
        onDone={() => setMode('list')}
      />
    )
  }

  if (mode === 'lesson' && selected) {
    const cards: Flashcard[] = selected.lesson.vocabulary.map((v) => ({
      hanzi: v.hanzi,
      pinyin: v.pinyin,
      meaning: v.meaning,
    }))
    return (
      <FlashcardDeck
        title={selected.lesson.title}
        cards={cards}
        onDone={() => setMode('list')}
      />
    )
  }

  const flat = flattenCourse()
  const units = course.units.map((unit, ui) => ({
    unit,
    items: flat.filter((f) => f.unitIndex === ui),
  }))

  return (
    <div className="pt-safe px-4 pb-8">
      <h1 className="py-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100">
        Review
      </h1>

      {/* Smart review */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-blue-500 p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Smart review</h2>
            <p className="text-sm text-white/85">
              {loading
                ? 'Loading…'
                : due.length > 0
                  ? `${due.length} word${due.length === 1 ? '' : 's'} due for review`
                  : 'Nothing due right now'}
            </p>
          </div>
          <Button
            color="white"
            onClick={() => setMode('due')}
            disabled={due.length === 0}
            className="px-4 py-2 text-sm"
          >
            Start
          </Button>
        </div>
      </div>

      {/* Lesson picker */}
      <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-widest text-slate-400">
        Review a lesson
      </h2>
      <div className="flex flex-col gap-5">
        {units.map(({ unit, items }) => (
          <div key={unit.id}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`h-3 w-3 rounded-full bg-gradient-to-br ${unit.color}`}
              />
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {unit.title}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {items.map((f) => (
                <button
                  key={f.lesson.id}
                  type="button"
                  onClick={() => {
                    setSelected(f)
                    setMode('lesson')
                  }}
                  className="flex flex-col gap-0.5 rounded-2xl bg-white p-3 text-left shadow-sm transition active:scale-[0.98] dark:bg-slate-800"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {f.lesson.title}
                  </span>
                  <span className="text-xs text-slate-400">
                    {f.lesson.vocabulary.length} words
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
