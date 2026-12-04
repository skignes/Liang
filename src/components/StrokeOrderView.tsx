import { useState } from 'react'
import { getStrokeData } from '../lib/strokes'
import { Button } from './Button'

export default function StrokeOrderView({ char }: { char: string }) {
  const data = getStrokeData(char)
  const [demo, setDemo] = useState(-1)
  const demoRunning = demo >= 0

  function showOrder() {
    if (demoRunning) return
    let i = 0
    setDemo(0)
    const timer = window.setInterval(() => {
      i++
      if (i >= medians.length) {
        window.clearInterval(timer)
        setDemo(-1)
      } else {
        setDemo(i)
      }
    }, 280)
  }

  if (!data) return <div className="text-sm text-slate-400">No stroke data</div>
  const { strokes, medians, transform } = data

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 1024 1024" className="h-24 w-24">
        <g transform={transform}>
          {strokes.map((d, i) => {
            const revealed = demoRunning ? i <= demo : true
            return (
              <path
                key={i}
                d={d}
                fill={revealed ? '#7c3aed' : '#e2e8f0'}
                className="transition-colors duration-200"
              />
            )
          })}
        </g>
        {!demoRunning &&
          medians.map((median, i) => {
            const p = median[0]
            return (
              <g key={i}>
                <circle cx={p[0]} cy={p[1]} r={26} fill="#7c3aed" />
                <text
                  x={p[0]}
                  y={p[1]}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={30}
                  fontWeight="bold"
                  fill="#fff"
                >
                  {i + 1}
                </text>
              </g>
            )
          })}
      </svg>
      <Button color="slate" onClick={showOrder} disabled={demoRunning} className="px-3 py-1.5 text-xs">
        Show order
      </Button>
    </div>
  )
}
