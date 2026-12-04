import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { course } from '../content/course'
import { flattenCourse, type FlatLesson } from '../lib/course'
import { db } from '../db/db'
import { useStore, levelForXp } from '../store/useStore'
import { FlameBadge, LevelBadge } from '../components/StatBadge'
import { CheckIcon, LockIcon, StarIcon, TrophyIcon } from '../components/Icons'

const STEP_PX = 100
const BANNER_PX = 100

type PathPoint = { x: number; y: number }

/** Build one smooth winding road through all path points (full height). */
function buildPath(nodes: PathPoint[], totalH: number): string {
  const first = nodes[0]
  const last = nodes[nodes.length - 1]
  let d = `M ${first.x} 0 C ${first.x} ${first.y / 2}, ${first.x} ${first.y / 2}, ${first.x} ${first.y}`
  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1]
    const curr = nodes[i]
    const midY = (prev.y + curr.y) / 2
    d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`
  }
  d += ` C ${last.x} ${(last.y + totalH) / 2}, ${last.x} ${(last.y + totalH) / 2}, ${last.x} ${totalH}`
  return d
}

function Node({
  color,
  isDone,
  isCurrent,
  isAvail,
  onClick,
}: {
  color: string
  isDone: boolean
  isCurrent: boolean
  isAvail: boolean
  onClick: () => void
}) {
  const size = isCurrent ? 'h-16 w-16' : 'h-14 w-14'
  const icon = isCurrent ? 'h-8 w-8' : 'h-6 w-6'
  const circle = isDone
    ? 'bg-gradient-to-br from-amber-300 to-amber-500 ring-4 ring-amber-300/30 dark:ring-amber-500/20'
    : isAvail
      ? `bg-gradient-to-br ${color} ring-4 ring-white/40 dark:ring-white/10`
      : 'bg-slate-200 dark:bg-slate-700'

  return (
    <div className="relative">
      <button
        type="button"
        disabled={!isAvail}
        onClick={onClick}
        className={`no-select relative flex ${size} items-center justify-center rounded-full shadow-lg transition ${
          isAvail ? 'active:scale-90' : ''
        } ${circle}`}
      >
        {isCurrent && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-40" />
        )}
        {isDone ? (
          <TrophyIcon className={`${icon} text-white`} />
        ) : isAvail ? (
          <StarIcon className={`${icon} text-white`} />
        ) : (
          <LockIcon className="h-5 w-5 text-slate-400 dark:text-slate-500" />
        )}
      </button>
      {isCurrent && (
        <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
          Start
        </span>
      )}
    </div>
  )
}

function CheckpointNode({
  color,
  isPassed,
  isCurrent,
  isAvailable,
  onClick,
}: {
  color: string
  isPassed: boolean
  isCurrent: boolean
  isAvailable: boolean
  onClick: () => void
}) {
  const bg = isPassed
    ? 'bg-gradient-to-br from-amber-300 to-amber-500 ring-4 ring-amber-300/30 dark:ring-amber-500/20'
    : isAvailable
      ? `bg-gradient-to-br ${color} ring-4 ring-white/40 dark:ring-white/10`
      : 'bg-slate-200 dark:bg-slate-700'

  return (
    <div className="relative">
      <button
        type="button"
        disabled={!isAvailable}
        onClick={onClick}
        className={`no-select relative flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg transition ${
          isAvailable ? 'active:scale-90' : ''
        } ${bg}`}
      >
        {isCurrent && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-brand-400 opacity-40" />
        )}
        {isPassed ? (
          <div className="relative">
            <TrophyIcon className="h-7 w-7 text-white" />
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
              <CheckIcon className="h-3.5 w-3.5 text-white" />
            </span>
          </div>
        ) : isAvailable ? (
          <TrophyIcon className="h-7 w-7 text-white" />
        ) : (
          <LockIcon className="h-5 w-5 text-slate-400 dark:text-slate-500" />
        )}
      </button>
      {(isCurrent || isAvailable) && (
        <span
          className={`absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest shadow-sm ${
            isPassed
              ? 'bg-white text-emerald-600 dark:bg-slate-800 dark:text-emerald-400'
              : isCurrent
                ? 'bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                : 'bg-white text-slate-400 dark:bg-slate-800 dark:text-slate-400'
          }`}
        >
          {isPassed ? 'Passed' : 'Checkpoint'}
        </span>
      )}
    </div>
  )
}

export default function LearnScreen() {
  const navigate = useNavigate()
  const { streak, xp } = useStore()
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [passedCheckpoints, setPassedCheckpoints] = useState<Set<string>>(new Set())

  useEffect(() => {
    void db.progress.toArray().then((rows) => {
      setCompleted(new Set(rows.filter((r) => r.completed).map((r) => r.lessonId)))
    })
    void db.checkpoints.toArray().then((rows) => {
      setPassedCheckpoints(new Set(rows.filter((r) => r.passed).map((r) => r.unitId)))
    })
  }, [])

  const flat = flattenCourse()

  const available = useMemo(() => {
    const s = new Set<string>()
    flat.forEach((f, i) => {
      if (i === 0) {
        s.add(f.lesson.id)
      } else {
        const prev = flat[i - 1]
        if (prev.unitIndex !== f.unitIndex) {
          // First lesson of a new unit → requires the previous unit's checkpoint.
          if (passedCheckpoints.has(prev.unit.id)) s.add(f.lesson.id)
        } else if (completed.has(prev.lesson.id)) {
          s.add(f.lesson.id)
        }
      }
    })
    return s
  }, [completed, flat, passedCheckpoints])

  const currentLessonId = useMemo(() => {
    return (
      flat.find((f) => available.has(f.lesson.id) && !completed.has(f.lesson.id))
        ?.lesson.id ?? null
    )
  }, [flat, available, completed])

  // The checkpoint that should be done next (all its unit's lessons done, not yet passed).
  const currentCheckpointId = useMemo(() => {
    for (let ui = 0; ui < course.units.length; ui++) {
      const unit = course.units[ui]
      const items = flat.filter((f) => f.unitIndex === ui)
      const allDone = items.every((f) => completed.has(f.lesson.id))
      if (allDone && !passedCheckpoints.has(unit.id)) return unit.id
    }
    return null
  }, [flat, completed, passedCheckpoints])

  // Build the continuous layout: banners, lesson nodes and checkpoint nodes.
  type LayoutItem =
    | { kind: 'banner'; unit: (typeof course.units)[number]; unitIndex: number; y: number }
    | { kind: 'lesson'; f: FlatLesson; x: number; y: number }
    | { kind: 'checkpoint'; unit: (typeof course.units)[number]; unitIndex: number; x: number; y: number }

  let y = 0
  let globalIndex = 0
  const layout: LayoutItem[] = []
  course.units.forEach((unit, ui) => {
    layout.push({ kind: 'banner', unit, unitIndex: ui, y: y + BANNER_PX / 2 })
    y += BANNER_PX
    flat
      .filter((f) => f.unitIndex === ui)
      .forEach((f) => {
        layout.push({
          kind: 'lesson',
          f,
          x: globalIndex % 2 === 0 ? 30 : 70,
          y: y + STEP_PX / 2,
        })
        y += STEP_PX
        globalIndex++
      })
    layout.push({
      kind: 'checkpoint',
      unit,
      unitIndex: ui,
      x: globalIndex % 2 === 0 ? 30 : 70,
      y: y + STEP_PX / 2,
    })
    y += STEP_PX
    globalIndex++
  })
  const totalHeight = y
  const pathNodes: PathPoint[] = layout
    .filter((l) => l.kind === 'lesson' || l.kind === 'checkpoint')
    .map((l) => ({ x: l.x, y: l.y }))

  return (
    <div className="pt-safe pb-16">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
            Spoken Chinese
          </h1>
          <p className="text-sm font-semibold text-slate-400">
            Beginner · Book 1
          </p>
        </div>
        <div className="flex gap-2">
          <FlameBadge value={streak} />
          <LevelBadge level={levelForXp(xp)} />
        </div>
      </div>

      {/* One continuous winding road */}
      <div className="relative" style={{ height: totalHeight }}>
        <svg
          viewBox={`0 0 100 ${totalHeight}`}
          preserveAspectRatio="none"
          className="absolute inset-0 z-0 h-full w-full"
          aria-hidden
        >
          <path
            d={buildPath(pathNodes, totalHeight)}
            fill="none"
            stroke="currentColor"
            strokeWidth={54}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="text-slate-200 dark:text-slate-800"
          />
          <path
            d={buildPath(pathNodes, totalHeight)}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="10 14"
            vectorEffect="non-scaling-stroke"
            className="text-slate-300 dark:text-slate-600"
          />
        </svg>

        {layout.map((item) => {
          if (item.kind === 'banner') {
            return (
              <div
                key={`b${item.unitIndex}`}
                className={`absolute left-5 right-5 z-10 -translate-y-1/2 rounded-2xl bg-gradient-to-r ${item.unit.color} px-4 py-3 text-white shadow-md`}
                style={{ top: item.y }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-white/80">
                      Unit {item.unitIndex + 1}
                    </div>
                    <div className="text-lg font-extrabold leading-tight">
                      {item.unit.title}
                    </div>
                  </div>
                  <div className="rounded-full bg-white/25 px-3 py-1 text-sm font-bold">
                    {
                      flat
                        .filter((f) => f.unitIndex === item.unitIndex)
                        .filter((f) => completed.has(f.lesson.id)).length
                    }
                    /{item.unit.lessons.length}
                  </div>
                </div>
              </div>
            )
          }
          if (item.kind === 'checkpoint') {
            const isPassed = passedCheckpoints.has(item.unit.id)
            const allDone = flat
              .filter((f) => f.unitIndex === item.unitIndex)
              .every((f) => completed.has(f.lesson.id))
            return (
              <div
                key={`cp${item.unitIndex}`}
                className="absolute z-20"
                style={{
                  left: `${item.x}%`,
                  top: item.y,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <CheckpointNode
                  color={item.unit.color}
                  isPassed={isPassed}
                  isCurrent={item.unit.id === currentCheckpointId}
                  isAvailable={allDone}
                  onClick={() => navigate(`/checkpoint/${item.unit.id}`)}
                />
              </div>
            )
          }
          return (
            <div
              key={item.f.lesson.id}
              className="absolute z-20"
              style={{
                left: `${item.x}%`,
                top: item.y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Node
                color={item.f.unit.color}
                isDone={completed.has(item.f.lesson.id)}
                isCurrent={item.f.lesson.id === currentLessonId}
                isAvail={available.has(item.f.lesson.id)}
                onClick={() => navigate(`/lesson/${item.f.lesson.id}`)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
