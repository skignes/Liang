import { useEffect, useRef, useState } from 'react'
import type { Exercise } from '../../types'
import { speak } from '../../lib/speech'
import { getStrokeMedians } from '../../lib/strokes'
import { Button } from '../Button'
import SpeakerButton from '../SpeakerButton'

const SIZE = 1024
const TOL = 120

function dist(a: number[], b: number[]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

interface Props {
  exercise: Exercise
  onResult: (correct: boolean) => void
}

export default function WritingExercise({ exercise, onResult }: Props) {
  const character = exercise.hanzi ?? exercise.answer
  const medians = getStrokeMedians(character) ?? []

  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const pts = useRef<number[][]>([])

  const [current, setCurrent] = useState(0)
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    if (exercise.pinyin) speak(exercise.pinyin)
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

  const toData = (e: React.PointerEvent): number[] => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const scale = SIZE / rect.width
    return [(e.clientX - rect.left) * scale, (e.clientY - rect.top) * scale]
  }

  const toCanvas = (p: number[]): number[] => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const scale = rect.width / SIZE
    return [p[0] * scale, p[1] * scale]
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const down = (e: React.PointerEvent) => {
    if (wrong || current >= medians.length) return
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

  function matches(user: number[][], median: number[][]): boolean {
    if (user.length < 2 || median.length < 2) return false
    const us = user[0]
    const ue = user[user.length - 1]
    const ms = median[0]
    const me = median[median.length - 1]
    const forward = dist(us, ms) < TOL && dist(ue, me) < TOL
    const backward = dist(us, me) < TOL && dist(ue, ms) < TOL
    return forward || backward
  }

  const reset = () => {
    clearCanvas()
    setCurrent(0)
    setWrong(false)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-center gap-2 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
          Stroke {Math.min(current + 1, medians.length)}/{medians.length}
        </span>
        <SpeakerButton text={exercise.pinyin ?? character} size="sm" />
        {exercise.meaning && (
          <span className="text-sm font-semibold text-slate-400">
            · {exercise.meaning}
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className={`relative min-h-[240px] w-full flex-1 overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800 ${
          wrong ? 'animate-shake' : ''
        }`}
      >
        <svg viewBox="0 0 1024 1024" className="absolute inset-0 h-full w-full">
          {medians.map((median, i) => {
            const d = median
              .map((p, j) => `${j === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
              .join(' ')
            const isDone = i < current
            const isCurrent = i === current
            const stroke = isDone ? '#7c3aed' : isCurrent ? '#a78bfa' : '#e2e8f0'
            const width = isCurrent ? 26 : 20
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          })}
          {medians.map((median, i) => {
            const p = median[0]
            const isDone = i < current
            const isCurrent = i === current
            const fill = isDone ? '#7c3aed' : isCurrent ? '#7c3aed' : '#cbd5e1'
            return (
              <g key={i}>
                <circle cx={p[0]} cy={p[1]} r={30} fill={fill} />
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
        <Button color="slate" onClick={reset} className="px-6 py-2.5 text-sm">
          Reset
        </Button>
      </div>
    </div>
  )
}
