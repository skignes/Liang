import { useEffect, useRef, useState } from 'react'
import type { Exercise } from '../../types'
import { speak } from '../../lib/speech'
import { getStrokeData } from '../../lib/strokes'
import { Button } from '../Button'
import SpeakerButton from '../SpeakerButton'

const SIZE = 1024
const TOL = 240
const MID_TOL = 300

function dist(a: number[], b: number[]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

function distToSegment(p: number[], a: number[], b: number[]): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len2 = dx * dx + dy * dy
  if (len2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1])
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}

function distToPolyline(p: number[], poly: number[][]): number {
  let min = Infinity
  for (let i = 0; i < poly.length - 1; i++) {
    min = Math.min(min, distToSegment(p, poly[i], poly[i + 1]))
  }
  return min
}

function samplePolyline(poly: number[][], t: number): number[] {
  const idx = Math.min(poly.length - 1, Math.floor(t * (poly.length - 1)))
  return poly[idx]
}

/** Check the stroke follows the correct direction (start near start, end near end) plus intermediate points. */
function matches(user: number[][], median: number[][]): boolean {
  if (user.length < 2 || median.length < 2) return false
  const us = user[0]
  const ue = user[user.length - 1]
  const ms = median[0]
  const me = median[median.length - 1]
  // Must start at the stroke's start and end at its end — no reverse direction.
  if (!(dist(us, ms) < TOL && dist(ue, me) < TOL)) return false
  for (const t of [0.25, 0.5, 0.75]) {
    const p = samplePolyline(user, t)
    if (distToPolyline(p, median) > MID_TOL) return false
  }
  return true
}

interface Props {
  exercise: Exercise
  onResult: (correct: boolean) => void
}

export default function WritingExercise({ exercise, onResult }: Props) {
  const character = exercise.hanzi ?? exercise.answer
  const data = getStrokeData(character)
  const medians = data?.medians ?? []
  const strokes = data?.strokes ?? []
  const transform = data?.transform ?? ''

  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const pts = useRef<number[][]>([])

  const [current, setCurrent] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [demoIndex, setDemoIndex] = useState(-1)
  const demoRunning = demoIndex >= 0

  useEffect(() => {
    speak(character)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.lineWidth = 14
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.strokeStyle = '#7c3aed'
      }
    }
    resize()
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize)
      ro.observe(container)
      return () => ro.disconnect()
    }
    return undefined
  }, [])

  const getTransform = () => {
    const rect = canvasRef.current!.getBoundingClientRect()
    // SVG uses preserveAspectRatio="xMidYMid meet", so scale to fit and center.
    const scale = Math.min(rect.width, rect.height) / SIZE
    const offsetX = (rect.width - SIZE * scale) / 2
    const offsetY = (rect.height - SIZE * scale) / 2
    return { rect, scale, offsetX, offsetY }
  }
  const toData = (e: React.PointerEvent): number[] => {
    const { rect, scale, offsetX, offsetY } = getTransform()
    return [
      (e.clientX - rect.left - offsetX) / scale,
      (e.clientY - rect.top - offsetY) / scale,
    ]
  }
  const toCanvas = (p: number[]): number[] => {
    const { scale, offsetX, offsetY } = getTransform()
    return [offsetX + p[0] * scale, offsetY + p[1] * scale]
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const down = (e: React.PointerEvent) => {
    if (wrong || demoRunning || current >= medians.length) return
    drawing.current = true
    pts.current = [toData(e)]
    canvasRef.current?.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return
    const p = toData(e)
    const prev = pts.current[pts.current.length - 1]
    pts.current.push(p)
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const a = toCanvas(prev)
    const b = toCanvas(p)
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    ctx.lineTo(b[0], b[1])
    ctx.stroke()
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    const median = medians[current]
    if (!median) return
    if (matches(pts.current, median)) {
      clearCanvas()
      setCurrent((c) => c + 1)
      if (current + 1 >= medians.length) onResult(true)
    } else {
      setWrong(true)
      clearCanvas()
      window.setTimeout(() => setWrong(false), 500)
    }
  }

  const reset = () => {
    clearCanvas()
    setCurrent(0)
    setWrong(false)
  }

  const showOrder = () => {
    if (demoRunning) return
    let i = 0
    setDemoIndex(0)
    const timer = window.setInterval(() => {
      i++
      if (i >= medians.length) {
        window.clearInterval(timer)
        setDemoIndex(-1)
      } else {
        setDemoIndex(i)
      }
    }, 320)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="text-center text-sm font-bold uppercase tracking-widest text-slate-400">
          Write · Stroke {Math.min(current + 1, medians.length)}/{medians.length}
        </div>
        <div className="flex items-center justify-center gap-3 text-center">
          <span className="hanzi text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            {character}
          </span>
          <span className="text-2xl font-semibold text-slate-500 dark:text-slate-300">
            {exercise.pinyin}
          </span>
          <SpeakerButton text={character} size="sm" />
          {exercise.meaning && (
            <span className="text-sm font-semibold text-slate-400">
              ({exercise.meaning})
            </span>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className={`relative min-h-[240px] w-full flex-1 overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800 ${
          wrong ? 'animate-shake' : ''
        }`}
      >
        <svg viewBox="0 0 1024 1024" className="absolute inset-0 h-full w-full">
          <g transform={transform}>
            {strokes.map((pathD, i) => {
              const isDone = demoRunning ? i <= demoIndex : i < current
              const isCurrent = !demoRunning && i === current
              const fill = isDone
                ? 'text-brand-600'
                : isCurrent
                  ? 'text-brand-400'
                  : 'text-slate-200 dark:text-slate-600'
              return (
                <path
                  key={i}
                  d={pathD}
                  className={`transition-colors duration-200 ${fill}`}
                  fill="currentColor"
                />
              )
            })}
          </g>
          {!demoRunning &&
            medians.map((median, i) => {
              const p = median[0]
              const isDone = i < current
              const isCurrent = i === current
              const bg = isDone ? '#7c3aed' : isCurrent ? '#7c3aed' : '#cbd5e1'
              return (
                <g key={i}>
                  <circle cx={p[0]} cy={p[1]} r={30} fill={bg} />
                  <text
                    x={p[0]}
                    y={p[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={34}
                    fontWeight="bold"
                    fill="#fff"
                  >
                    {i + 1}
                  </text>
                </g>
              )
            })}
        </svg>

        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
        />
      </div>

      <div className="flex items-center justify-center gap-3">
        <Button color="slate" onClick={showOrder} disabled={demoRunning} className="px-5 py-2.5 text-sm">
          Show order
        </Button>
        <Button color="slate" onClick={reset} className="px-5 py-2.5 text-sm">
          Reset
        </Button>
      </div>
    </div>
  )
}
