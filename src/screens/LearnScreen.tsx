import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { course } from '../content/course'
import { flattenCourse, type FlatLesson } from '../lib/course'
import { db } from '../db/db'
import { useStore, levelForXp } from '../store/useStore'
import { FlameBadge, LevelBadge } from '../components/StatBadge'
import { LockIcon, StarIcon, TrophyIcon } from '../components/Icons'

const STEP_PX = 100
const BANNER_PX = 100

type LessonNode = { f: FlatLesson; x: number; y: number }

/** Build one smooth winding road through all lesson nodes (full height). */
function buildPath(nodes: LessonNode[], totalH: number): string {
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

export default function LearnScreen() {
  const navigate = useNavigate()
  const { streak, xp } = useStore()
  const [completed, setCompleted] = useState<Set<string>>(new Set())

  useEffect(() => {
    void db.progress.toArray().then((rows) => {
      setCompleted(new Set(rows.filter((r) => r.completed).map((r) => r.lessonId)))
    })
  }, [])

  const flat = flattenCourse()

  const available = useMemo(() => {
    const s = new Set<string>()
    flat.forEach((f, i) => {
      if (i === 0 || completed.has(flat[i - 1].lesson.id)) s.add(f.lesson.id)
    })
    return s
  }, [completed, flat])

  const currentLessonId = useMemo(() => {
    return (
      flat.find((f) => available.has(f.lesson.id) && !completed.has(f.lesson.id))
        ?.lesson.id ?? null
    )
  }, [flat, available, completed])

  // Build the continuous layout: banners + lesson nodes with global positions.
  type LayoutItem =
    | { kind: 'banner'; unit: (typeof course.units)[number]; unitIndex: number; y: number }
    | { kind: 'lesson'; node: LessonNode }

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
          node: {
            f,
            x: globalIndex % 2 === 0 ? 30 : 70,
            y: y + STEP_PX / 2,
          },
        })
        y += STEP_PX
        globalIndex++
      })
  })
  const totalHeight = y
  const lessonNodes = layout
    .filter((l): l is { kind: 'lesson'; node: LessonNode } => l.kind === 'lesson')
    .map((l) => l.node)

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
            d={buildPath(lessonNodes, totalHeight)}
            fill="none"
            stroke="currentColor"
            strokeWidth={54}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="text-slate-200 dark:text-slate-800"
          />
          <path
            d={buildPath(lessonNodes, totalHeight)}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="10 14"
            vectorEffect="non-scaling-stroke"
            className="text-slate-300 dark:text-slate-600"
          />
        </svg>

        {/* Checkpoint banners (over the road) */}
        {layout.map((item) =>
          item.kind === 'banner' ? (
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
          ) : (
            <div
              key={item.node.f.lesson.id}
              className="absolute z-20"
              style={{
                left: `${item.node.x}%`,
                top: item.node.y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Node
                color={item.node.f.unit.color}
                isDone={completed.has(item.node.f.lesson.id)}
                isCurrent={item.node.f.lesson.id === currentLessonId}
                isAvail={available.has(item.node.f.lesson.id)}
                onClick={() => navigate(`/lesson/${item.node.f.lesson.id}`)}
              />
            </div>
          ),
        )}
      </div>
    </div>
  )
}
