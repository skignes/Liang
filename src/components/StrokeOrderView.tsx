import { useState } from 'react'
import { getStrokeMedians } from '../lib/strokes'
import { Button } from './Button'

export default function StrokeOrderView({ char }: { char: string }) {
  const medians = getStrokeMedians(char)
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

  if (medians.length === 0) {
    return <div className="text-sm text-slate-400">No stroke data</div>
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 1024 1024" className="h-24 w-24">
        {medians.map((median, i) => {
          const d = median
            .map((p, j) => `${j === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
            .join(' ')
          const revealed = demoRunning ? i <= demo : true
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={revealed ? '#7c3aed' : '#e2e8f0'}
              strokeWidth={28}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors duration-200"
            />
          )
        })}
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
