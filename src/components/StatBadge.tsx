import type { ReactNode } from 'react'
import { FlameIcon, TrophyIcon } from './Icons'

export function StatBadge({
  icon,
  value,
  color,
}: {
  icon: ReactNode
  value: string | number
  color: string
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 font-extrabold shadow-sm dark:bg-slate-800/90">
      <span className={color}>{icon}</span>
      <span className="text-sm text-slate-700 dark:text-slate-200">{value}</span>
    </div>
  )
}

export function FlameBadge({ value }: { value: number }) {
  return (
    <StatBadge
      icon={<FlameIcon className="h-5 w-5" />}
      value={value}
      color="text-orange-500"
    />
  )
}

export function LevelBadge({ level }: { level: number }) {
  return (
    <StatBadge
      icon={<TrophyIcon className="h-5 w-5" />}
      value={`Lv ${level}`}
      color="text-brand-500"
    />
  )
}
