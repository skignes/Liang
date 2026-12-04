import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { course } from '../content/course'
import { generateCheckpoint } from '../lib/checkpoint'
import { useStore, XP_PER_ANSWER } from '../store/useStore'
import { db } from '../db/db'
import { flagWordsForReview } from '../lib/srs'
import { playComplete, playCorrect, playWrong } from '../lib/sounds'
import type { Exercise, Feedback, VocabItem } from '../types'
import McqExercise from '../components/exercises/McqExercise'
import { Button } from '../components/Button'
import { CheckIcon, FlameIcon, TrophyIcon, XIcon } from '../components/Icons'

const PASS_RATE = 0.8

function findVocab(exercise: Exercise, vocab: VocabItem[]): VocabItem | undefined {
  return vocab.find(
    (v) =>
      v.hanzi === exercise.prompt ||
      v.meaning === exercise.prompt ||
      v.hanzi === exercise.answer ||
      v.meaning === exercise.answer ||
      v.pinyin === exercise.answer,
  )
}

export default function CheckpointScreen() {
  const { unitId = '' } = useParams()
  const navigate = useNavigate()
  const { addXp, streak } = useStore()

  const unit = course.units.find((u) => u.id === unitId)
  const vocab = useMemo(() => unit?.lessons.flatMap((l) => l.vocabulary) ?? [], [unit])
  const [attempt, setAttempt] = useState(0)
  const exercises = useMemo(
    () => (unit ? generateCheckpoint(unit) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unitId, attempt],
  )

  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [finished, setFinished] = useState(false)

  if (!unit) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-lg font-bold">Checkpoint not found.</p>
        <Button onClick={() => navigate('/')}>Back</Button>
      </div>
    )
  }

  const total = exercises.length
  const exercise = exercises[index]
  const progress = finished ? 100 : (index / total) * 100
  const score = Math.round((correctCount / Math.max(1, total)) * 100)
  const didPass = correctCount / Math.max(1, total) >= PASS_RATE

  function submit() {
    if (answer == null || feedback !== 'idle') return
    if (answer === exercise.answer) {
      setFeedback('correct')
      playCorrect()
      setCorrectCount((c) => c + 1)
      addXp(XP_PER_ANSWER)
    } else {
      setFeedback('wrong')
      playWrong()
      const wrong = findVocab(exercise, vocab)
      if (wrong) setWrongIds((w) => [...w, wrong.id])
    }
  }

  function next() {
    if (index + 1 >= total) {
      finish()
    } else {
      setIndex(index + 1)
      setAnswer(null)
      setFeedback('idle')
    }
  }

  function finish() {
    setFinished(true)
    playComplete()
    if (correctCount / Math.max(1, total) >= PASS_RATE) {
      void db.checkpoints.put({
        unitId,
        passed: true,
        passedAt: Date.now(),
        bestScore: score,
      })
      void flagWordsForReview(wrongIds)
    }
  }

  function retry() {
    setAttempt((a) => a + 1)
    setIndex(0)
    setAnswer(null)
    setFeedback('idle')
    setCorrectCount(0)
    setWrongIds([])
    setFinished(false)
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Top bar */}
      <div className="pt-safe flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-slate-400 active:text-slate-600"
          aria-label="Exit"
        >
          <XIcon className="h-7 w-7" />
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-duo transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-1 font-extrabold text-orange-500">
          <FlameIcon className="h-5 w-5" />
          <span className="text-sm text-slate-600 dark:text-slate-300">{streak}</span>
        </div>
      </div>

      {!finished ? (
        <div className="flex flex-1 flex-col px-5 pb-8 pt-2">
          <div className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            Checkpoint · {unit.title}
          </div>
          <div key={exercise.id} className="animate-rise flex flex-1 flex-col justify-center">
            <McqExercise
              exercise={exercise}
              value={answer}
              onSelect={setAnswer}
              feedback={feedback}
            />
          </div>

          <div className="mt-6 min-h-[80px]">
            {feedback === 'correct' && (
              <div className="flex flex-col gap-3">
                <div className="animate-rise flex items-center gap-3 rounded-2xl bg-duo p-4 text-white shadow-[0_4px_0_#46a302]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25">
                    <CheckIcon className="h-6 w-6" />
                  </span>
                  <span className="text-2xl font-extrabold">Nice!</span>
                </div>
                <Button color="duo" fullWidth onClick={next}>
                  Continue
                </Button>
              </div>
            )}
            {feedback === 'wrong' && (
              <div className="flex flex-col gap-3">
                <div className="animate-rise flex items-center justify-between gap-3 rounded-2xl bg-rose-500 p-4 text-white shadow-[0_4px_0_#9f1239]">
                  <div className="text-sm font-bold uppercase tracking-wide text-white/80">
                    Correct answer
                  </div>
                  <div className="hanzi text-2xl font-extrabold">{exercise.answer}</div>
                </div>
                <Button color="duo" fullWidth onClick={next}>
                  Continue
                </Button>
              </div>
            )}
            {feedback === 'idle' && (
              <Button color="duo" fullWidth disabled={answer == null} onClick={submit}>
                Check
              </Button>
            )}
          </div>
        </div>
      ) : didPass ? (
        /* Passed */
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <TrophyIcon className="h-16 w-16 text-amber-400" />
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Checkpoint passed!
          </h2>
          <p className="text-lg font-bold text-slate-500 dark:text-slate-300">
            {correctCount}/{total} correct · {score}%
          </p>
          <p className="text-sm text-slate-400">
            Words you missed were added to your Review tab.
          </p>
          <Button color="duo" fullWidth onClick={() => navigate('/')}>
            Continue
          </Button>
        </div>
      ) : (
        /* Failed */
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-6xl">🙈</div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Almost there!
          </h2>
          <p className="text-lg font-bold text-slate-500 dark:text-slate-300">
            {correctCount}/{total} correct · need {Math.ceil(total * PASS_RATE)}
          </p>
          <Button color="duo" fullWidth onClick={retry}>
            Try again
          </Button>
          <Button color="slate" fullWidth onClick={() => navigate('/')}>
            Back to Learn
          </Button>
        </div>
      )}
    </div>
  )
}
