import { useEffect } from 'react'
import type { Exercise, Feedback } from '../../types'
import { speak } from '../../lib/speech'
import SpeakerButton from '../SpeakerButton'

interface Props {
  exercise: Exercise
  value: string | null
  onSelect: (v: string) => void
  feedback: Feedback
}

const TONES = [
  { n: 1, mark: 'ā', label: '1st' },
  { n: 2, mark: 'á', label: '2nd' },
  { n: 3, mark: 'ǎ', label: '3rd' },
  { n: 4, mark: 'à', label: '4th' },
]

export default function ToneExercise({ exercise, value, onSelect, feedback }: Props) {
  useEffect(() => {
    if (exercise.audio) speak(exercise.audio)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id])

  return (
    <div className="flex flex-col items-center gap-6">
      <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
        Which tone?
      </span>
      <SpeakerButton text={exercise.audio ?? ''} />

      <div className="grid w-full grid-cols-2 gap-3">
        {TONES.map(({ n, mark, label }) => {
          const isAnswer = n === exercise.tone
          const isSelected = value === String(n)
          let cls =
            'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
          if (feedback !== 'idle') {
            if (isAnswer)
              cls =
                'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-900/40 dark:text-emerald-300'
            else if (isSelected)
              cls =
                'border-rose-500 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-900/40 dark:text-rose-300'
            else cls = `opacity-40 ${cls}`
          } else if (isSelected) {
            cls =
              'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/40 dark:text-brand-300'
          }
          return (
            <button
              key={n}
              type="button"
              onClick={() => onSelect(String(n))}
              disabled={feedback !== 'idle'}
              className={`flex flex-col items-center rounded-2xl border-2 py-4 font-bold transition ${cls}`}
            >
              <span className="text-4xl leading-none">{mark}</span>
              <span className="mt-1 text-xs uppercase tracking-wider opacity-70">
                {label} tone
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
