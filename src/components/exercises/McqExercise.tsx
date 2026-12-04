import { useEffect } from 'react'
import type { Exercise, Feedback } from '../../types'
import { speak } from '../../lib/speech'
import { hasCjk } from '../../lib/text'
import SpeakerButton from '../SpeakerButton'

interface Props {
  exercise: Exercise
  value: string | null
  onSelect: (v: string) => void
  feedback: Feedback
}

const INSTRUCTIONS: Record<string, string> = {
  match: 'What does this mean?',
  reverseMatch: 'Pick the correct characters',
  pinyin: 'Pick the correct pinyin',
  listen: 'What did you hear?',
  translate: 'What does this mean?',
  fillBlank: 'Fill in the blank',
}

export default function McqExercise({ exercise, value, onSelect, feedback }: Props) {
  const instruction = INSTRUCTIONS[exercise.type] ?? ''
  const isListen = exercise.type === 'listen'
  const isFillBlank = exercise.type === 'fillBlank'
  const isTranslate = exercise.type === 'translate'

  useEffect(() => {
    if (isListen && exercise.audio) speak(exercise.audio)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id])

  let promptNode: React.ReactNode
  if (isListen) {
    promptNode = (
      <SpeakerButton text={exercise.audio ?? exercise.answer} />
    )
  } else if (isFillBlank) {
    const display = (exercise.sentence ?? '').replace(exercise.blank ?? '', '＿＿')
    promptNode = (
      <div className="hanzi text-5xl font-extrabold tracking-widest text-slate-800 dark:text-slate-100">
        {display}
      </div>
    )
  } else {
    const display = exercise.hanzi ?? exercise.prompt
    promptNode = (
      <div
        className={`${
          hasCjk(display) ? 'hanzi' : ''
        } text-5xl font-extrabold text-slate-800 dark:text-slate-100`}
      >
        {display}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
          {instruction}
        </span>
        {promptNode}
        {(isTranslate || isFillBlank) && exercise.pinyin && (
          <span className="text-lg text-slate-400">{exercise.pinyin}</span>
        )}
        {isFillBlank && exercise.meaning && (
          <span className="text-sm font-semibold text-slate-400">
            ({exercise.meaning})
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {exercise.options?.map((opt) => {
          const isAnswer = opt === exercise.answer
          const isSelected = value === opt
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
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              disabled={feedback !== 'idle'}
              className={`rounded-2xl border-2 p-4 text-left text-xl font-bold transition ${cls}`}
            >
              <span className={hasCjk(opt) ? 'hanzi' : ''}>{opt}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
