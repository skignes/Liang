import { useState } from 'react'
import type { Exercise, Feedback } from '../../types'
import { hasCjk } from '../../lib/text'

interface Props {
  exercise: Exercise
  onSelect: (v: string) => void
  feedback: Feedback
}

export default function BuildSentenceExercise({ exercise, onSelect, feedback }: Props) {
  const bank = exercise.wordBank ?? []
  const [selectedIdx, setSelectedIdx] = useState<number[]>([])

  const add = (i: number) => {
    if (selectedIdx.includes(i) || feedback !== 'idle') return
    const next = [...selectedIdx, i]
    setSelectedIdx(next)
    onSelect(next.map((k) => bank[k]).join(''))
  }

  const remove = (pos: number) => {
    if (feedback !== 'idle') return
    const next = selectedIdx.filter((_, p) => p !== pos)
    setSelectedIdx(next)
    onSelect(next.map((k) => bank[k]).join(''))
  }

  const answerBoxCls =
    feedback === 'correct'
      ? 'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-900/30'
      : feedback === 'wrong'
        ? 'border-rose-500 bg-rose-50 dark:border-rose-500 dark:bg-rose-900/30'
        : 'border-slate-300 dark:border-slate-600'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
          Build the sentence
        </span>
        {exercise.meaning && (
          <span className="text-lg font-semibold text-slate-500 dark:text-slate-300">
            “{exercise.meaning}”
          </span>
        )}
      </div>

      {/* Answer area */}
      <div
        className={`flex min-h-[72px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 transition ${answerBoxCls}`}
      >
        {selectedIdx.length === 0 ? (
          <span className="px-2 text-lg text-slate-300 dark:text-slate-600">
            Tap the words…
          </span>
        ) : (
          selectedIdx.map((k, pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => remove(pos)}
              className="hanzi rounded-xl bg-white px-3 py-2 text-2xl font-bold text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100"
            >
              {bank[k]}
            </button>
          ))
        )}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap justify-center gap-2">
        {bank.map((word, i) => {
          const used = selectedIdx.includes(i)
          return (
            <button
              key={i}
              type="button"
              onClick={() => add(i)}
              disabled={used || feedback !== 'idle'}
              className={`rounded-xl border-2 px-4 py-3 text-2xl font-bold transition ${
                used
                  ? 'border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-600'
                  : 'border-slate-200 bg-white text-slate-800 shadow-sm active:translate-y-0.5 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100'
              }`}
            >
              <span className={hasCjk(word) ? 'hanzi' : ''}>{word}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
