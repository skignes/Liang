import { useRef, useState } from 'react'
import type { Exercise } from '../../types'
import {
  isSpeechRecognitionAvailable,
  recognizeChinese,
  type RecognitionHandle,
} from '../../lib/speech'
import { hasCjk } from '../../lib/text'
import { Button } from '../Button'
import SpeakerButton from '../SpeakerButton'
import { MicIcon } from '../Icons'

interface Props {
  exercise: Exercise
  onResult: (correct: boolean) => void
}

export default function SpeakExercise({ exercise, onResult }: Props) {
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle')
  const [transcript, setTranscript] = useState('')
  const [available] = useState(isSpeechRecognitionAvailable())
  const rec = useRef<RecognitionHandle | null>(null)

  const hanzi = exercise.hanzi ?? exercise.answer

  const start = () => {
    if (!available) {
      setTranscript('')
      setState('done')
      return
    }
    setState('listening')
    setTranscript('')
    rec.current = recognizeChinese(
      (texts) => {
        setTranscript(texts[0] ?? '')
        setState('done')
      },
      () => {
        setState('done')
      },
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
        Repeat aloud
      </span>

      <div className="flex flex-col items-center gap-2">
        <div className="hanzi text-5xl font-extrabold text-slate-800 dark:text-slate-100">
          {hanzi}
        </div>
        {exercise.pinyin && (
          <div className="text-xl text-slate-500 dark:text-slate-300">
            {exercise.pinyin}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <SpeakerButton text={exercise.audio ?? hanzi} />
        <button
          type="button"
          onClick={start}
          disabled={state === 'listening'}
          className={`flex h-24 w-24 items-center justify-center rounded-full text-white transition ${
            state === 'listening'
              ? 'animate-pulse bg-rose-500'
              : 'bg-brand-600 shadow-[0_4px_0_#4c1d95] active:translate-y-[3px]'
          }`}
        >
          <MicIcon className="h-10 w-10" />
        </button>
      </div>

      {state === 'listening' && (
        <div className="text-lg font-bold text-brand-600 dark:text-brand-400">
          Listening…
        </div>
      )}

      {state === 'done' && (
        <div className="flex w-full flex-col items-center gap-3">
          {available ? (
            transcript ? (
              <div className="rounded-2xl bg-slate-100 px-4 py-2 dark:bg-slate-800">
                <span className={hasCjk(transcript) ? 'hanzi' : ''}>
                  “{transcript}”
                </span>
              </div>
            ) : (
              <div className="text-slate-400">
                Didn't quite catch that — no worries!
              </div>
            )
          ) : (
            <div className="max-w-xs text-sm text-slate-400">
              Speech recognition isn't available offline. Practice saying it out
              loud, then continue.
            </div>
          )}
          <Button color="green" fullWidth onClick={() => onResult(true)}>
            I said it ✓
          </Button>
        </div>
      )}
    </div>
  )
}
