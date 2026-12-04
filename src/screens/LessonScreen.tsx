import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { findLesson } from '../lib/course'
import { useStore, XP_PER_ANSWER } from '../store/useStore'
import { db } from '../db/db'
import { addVocabToSrs } from '../lib/srs'
import { playComplete, playCorrect, playWrong } from '../lib/sounds'
import type { Exercise, Feedback } from '../types'
import McqExercise from '../components/exercises/McqExercise'
import ToneExercise from '../components/exercises/ToneExercise'
import BuildSentenceExercise from '../components/exercises/BuildSentenceExercise'
import WritingExercise from '../components/exercises/WritingExercise'
import SpeakExercise from '../components/exercises/SpeakExercise'
import Mascot from '../components/Mascot'
import { Button } from '../components/Button'
import SpeakerButton from '../components/SpeakerButton'
import { CheckIcon, FlameIcon, XIcon } from '../components/Icons'

const SELF_TYPES: Exercise['type'][] = ['writing', 'speak']

const PRAISES = ['Nice!', 'Great!', 'Awesome!', 'Perfect!', 'Excellent!', 'Well done!', 'Superb!']

function answerDisplay(exercise: Exercise): string {
  if (exercise.type === 'tone') {
    const marks: Record<number, string> = { 1: 'ā (1st)', 2: 'á (2nd)', 3: 'ǎ (3rd)', 4: 'à (4th)' }
    return marks[exercise.tone ?? 1] ?? exercise.answer
  }
  return exercise.answer
}

function hanziSize(hanzi: string): string {
  const len = hanzi.length
  if (len >= 4) return 'text-5xl'
  if (len === 3) return 'text-6xl'
  if (len === 2) return 'text-7xl'
  return 'text-8xl'
}

export default function LessonScreen() {
  const { lessonId = '' } = useParams()
  const navigate = useNavigate()
  const flat = findLesson(lessonId)

  const { addXp, markLessonComplete, streak } = useStore()

  const [introIdx, setIntroIdx] = useState(0)
  const [queue, setQueue] = useState<Exercise[]>(flat ? flat.lesson.exercises : [])
  const [answer, setAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [doneCount, setDoneCount] = useState(0)
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set())
  const [praise, setPraise] = useState('Nice!')

  if (!flat) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-lg font-bold">Lesson not found.</p>
        <Button onClick={() => navigate('/')}>Back to Learn</Button>
      </div>
    )
  }

  const { lesson, unit } = flat
  const total = lesson.exercises.length
  const introCount = lesson.vocabulary.length
  const inIntro = introIdx < introCount
  const exercise = queue[0]
  const isSelf = SELF_TYPES.includes(exercise.type)
  const isRetry = failedIds.has(exercise.id) && feedback === 'idle'

  const totalSteps = introCount + total
  const step = inIntro ? introIdx : introCount + doneCount
  const progress = finished ? 100 : (step / totalSteps) * 100

  function markResult(correct: boolean) {
    if (feedback !== 'idle') return
    if (correct) {
      setFeedback('correct')
      setPraise(PRAISES[Math.floor(Math.random() * PRAISES.length)])
      playCorrect()
      addXp(XP_PER_ANSWER)
      setXpEarned((x) => x + XP_PER_ANSWER)
      setDoneCount((d) => d + 1)
    } else {
      setFeedback('wrong')
      playWrong()
      setMistakes((m) => m + 1)
      setFailedIds((prev) => new Set(prev).add(exercise.id))
    }
  }

  function submit() {
    if (answer == null) return
    markResult(answer === exercise.answer)
  }

  function next() {
    if (feedback === 'correct') {
      const rest = queue.slice(1)
      if (rest.length === 0) {
        finish()
      } else {
        setQueue(rest)
        setAnswer(null)
        setFeedback('idle')
      }
    } else {
      // Wrong answer → put it back at the end to retry later.
      setQueue([...queue.slice(1), exercise])
      setAnswer(null)
      setFeedback('idle')
    }
  }

  function finish() {
    setFinished(true)
    playComplete()
    markLessonComplete()
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
    void db.progress.put({
      lessonId: lesson.id,
      completed: true,
      stars,
      xp: xpEarned,
      lastCompletedAt: Date.now(),
    })
    void addVocabToSrs(lesson.vocabulary)
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Top bar */}
      <div className="pt-safe flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-slate-400 active:text-slate-600"
          aria-label="Exit lesson"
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

      {inIntro ? (
        /* New words intro */
        <div className="flex flex-1 flex-col px-5 pb-8 pt-4">
          <div className="flex flex-1 flex-col items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
                New word
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                {introIdx + 1}/{introCount}
              </span>
            </div>

            <div className="flex w-full flex-col items-center gap-3 rounded-3xl bg-white p-8 shadow-lg dark:bg-slate-800">
              <div
                className={`hanzi ${hanziSize(lesson.vocabulary[introIdx].hanzi)} font-extrabold text-slate-800 dark:text-slate-100`}
              >
                {lesson.vocabulary[introIdx].hanzi}
              </div>
              <div className="text-2xl font-semibold text-slate-500 dark:text-slate-300">
                {lesson.vocabulary[introIdx].pinyin}
              </div>
              <div className="text-xl font-semibold text-slate-700 dark:text-slate-200">
                {lesson.vocabulary[introIdx].meaning}
              </div>
              <SpeakerButton text={lesson.vocabulary[introIdx].hanzi} size="sm" />
            </div>

            <Button color="duo" fullWidth onClick={() => setIntroIdx((i) => i + 1)}>
              {introIdx + 1 >= introCount ? 'Start lesson' : 'Next'}
            </Button>
            <button
              type="button"
              onClick={() => setIntroIdx(introCount)}
              className="text-sm font-bold text-slate-400 active:text-slate-600"
            >
              Skip
            </button>
          </div>
        </div>
      ) : !finished ? (
        /* Exercise */
        <div className="flex flex-1 flex-col px-5 pb-8 pt-2">
          <div
            key={exercise.id}
            className="animate-rise flex flex-1 flex-col justify-center"
          >
            <Mascot mood={feedback} />
            <div className="mb-4 mt-3 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
              <span>{unit.title}</span>
              {isRetry && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                  Review
                </span>
              )}
            </div>
            {exercise.type === 'tone' ? (
              <ToneExercise
                exercise={exercise}
                value={answer}
                onSelect={setAnswer}
                feedback={feedback}
              />
            ) : exercise.type === 'buildSentence' ? (
              <BuildSentenceExercise
                exercise={exercise}
                onSelect={setAnswer}
                feedback={feedback}
              />
            ) : exercise.type === 'writing' ? (
              <WritingExercise exercise={exercise} onResult={markResult} />
            ) : exercise.type === 'speak' ? (
              <SpeakExercise exercise={exercise} onResult={markResult} />
            ) : (
              <McqExercise
                exercise={exercise}
                value={answer}
                onSelect={setAnswer}
                feedback={feedback}
              />
            )}
          </div>

          {/* Feedback / footer */}
          <div className="mt-6 min-h-[80px]">
            {feedback === 'correct' && (
              <div className="flex flex-col gap-3">
                <div className="animate-rise flex items-center gap-3 rounded-2xl bg-duo p-4 text-white shadow-[0_4px_0_#46a302]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25">
                    <CheckIcon className="h-6 w-6" />
                  </span>
                  <span className="text-2xl font-extrabold">{praise}</span>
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
                  <div className="hanzi text-2xl font-extrabold">
                    {answerDisplay(exercise)}
                  </div>
                </div>
                <Button color="duo" fullWidth onClick={next}>
                  Continue
                </Button>
              </div>
            )}
            {feedback === 'idle' && !isSelf && (
              <Button color="duo" fullWidth disabled={answer == null} onClick={submit}>
                Check
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Completion screen */
        <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`animate-pop text-5xl ${
                  n <= (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1)
                    ? ''
                    : 'opacity-20 grayscale'
                }`}
              >
                ⭐
              </span>
            ))}
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Lesson complete!
          </h2>
          <div className="flex items-center gap-3 text-lg font-bold text-slate-600 dark:text-slate-300">
            <span className="text-orange-500">+{xpEarned} XP</span>
          </div>
          <Button color="duo" fullWidth onClick={() => navigate('/')}>
            Continue
          </Button>
        </div>
      )}
    </div>
  )
}
