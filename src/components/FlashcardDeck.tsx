import { useState } from 'react'
import { speak } from '../lib/speech'
import { Button } from './Button'
import { ChevronLeftIcon } from './Icons'

export interface Flashcard {
  hanzi: string
  pinyin: string
  meaning: string
}

interface Props {
  cards: Flashcard[]
  /** If provided, shows the rating buttons and calls this with (index, quality). */
  onRate?: (index: number, quality: number) => void
  onDone: () => void
  title?: string
}

const RATINGS = [
  { q: 0, label: 'Again', color: 'red' as const },
  { q: 3, label: 'Hard', color: 'amber' as const },
  { q: 4, label: 'Good', color: 'blue' as const },
  { q: 5, label: 'Easy', color: 'green' as const },
]

export default function FlashcardDeck({ cards, onRate, onDone, title }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState(0)

  const current = cards[reviewed]
  const isLast = reviewed >= cards.length - 1

  function advance() {
    if (isLast) {
      onDone()
    } else {
      setReviewed((r) => r + 1)
      setFlipped(false)
    }
  }

  function rate(quality: number) {
    onRate?.(reviewed, quality)
    advance()
  }

  if (!current) return null

  return (
    <div className="pt-safe flex min-h-[85vh] flex-col px-5 pb-8">
      <div className="flex items-center gap-3 py-4">
        <button
          type="button"
          onClick={onDone}
          className="text-slate-400 active:text-slate-600"
          aria-label="Back"
        >
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <h1 className="flex-1 text-xl font-extrabold text-slate-800 dark:text-slate-100">
          {title ?? 'Review'}
        </h1>
        <div className="text-sm font-bold text-slate-400">
          {reviewed + 1}/{cards.length}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <div className="relative h-72 w-full [perspective:1200px]">
          <div
            key={reviewed}
            className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
              flipped ? '[transform:rotateY(180deg)]' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setFlipped(true)
                speak(current.hanzi)
              }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-white shadow-lg [backface-visibility:hidden] dark:bg-slate-800"
            >
              <span className="hanzi text-7xl font-extrabold text-slate-800 dark:text-slate-100">
                {current.hanzi}
              </span>
              <span className="text-sm font-semibold text-slate-400">
                Tap to reveal
              </span>
            </button>
            <button
              type="button"
              onClick={() => speak(current.hanzi)}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-3xl bg-brand-600 text-white shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
            >
              <span className="hanzi text-4xl font-bold">{current.hanzi}</span>
              <span className="text-2xl font-semibold">{current.pinyin}</span>
              <span className="text-xl text-white/90">{current.meaning}</span>
            </button>
          </div>
        </div>

        {flipped && (
          onRate ? (
            <div className="mt-6 grid grid-cols-4 gap-2">
              {RATINGS.map((r) => (
                <Button
                  key={r.q}
                  color={r.color}
                  onClick={() => rate(r.q)}
                  className="px-1 py-2.5 text-xs"
                >
                  {r.label}
                </Button>
              ))}
            </div>
          ) : (
            <Button color="duo" fullWidth className="mt-6" onClick={advance}>
              {isLast ? 'Done' : 'Next'}
            </Button>
          )
        )}
      </div>
    </div>
  )
}
