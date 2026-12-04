import type { Feedback } from '../types'

export default function Mascot({ mood }: { mood: Feedback }) {
  const emoji = mood === 'correct' ? '🐼' : mood === 'wrong' ? '🐼' : '🐼'
  return (
    <div className="flex flex-col items-center">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full bg-white text-4xl shadow-md ring-2 ring-brand-100 dark:bg-slate-800 dark:ring-brand-900/40 ${
          mood === 'correct' ? 'animate-pop' : mood === 'idle' ? 'animate-float' : ''
        }`}
      >
        {emoji}
      </div>
      {mood === 'correct' && (
        <span className="mt-1 text-xs font-bold text-duo">✨</span>
      )}
    </div>
  )
}
