import { useEffect, useState } from 'react'
import {
  XP_PER_LEVEL,
  levelForXp,
  useStore,
  xpIntoLevel,
} from '../store/useStore'
import { db } from '../db/db'
import { FlameIcon, BookIcon, TrophyIcon } from '../components/Icons'
import { Button } from '../components/Button'
import type { ReactNode } from 'react'

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
      <span className={color}>{icon}</span>
      <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
        {value}
      </span>
      <span className="text-xs font-semibold text-slate-400">{label}</span>
    </div>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-duo' : 'bg-slate-300 dark:bg-slate-600'
      }`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
          checked ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  )
}

function SettingRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
      <span className="font-bold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {children}
    </div>
  )
}

export default function ProfileScreen() {
  const s = useStore()
  const [confirming, setConfirming] = useState(false)
  const [words, setWords] = useState(0)
  const [lessons, setLessons] = useState(0)

  function loadStats() {
    void db.srs.count().then(setWords)
    void db.progress
      .toArray()
      .then((rows) => setLessons(rows.filter((r) => r.completed).length))
  }

  useEffect(() => {
    loadStats()
  }, [])

  function reset() {
    void db.progress.clear()
    void db.srs.clear()
    s.resetProgress()
    setConfirming(false)
    loadStats()
  }

  const level = levelForXp(s.xp)
  const into = xpIntoLevel(s.xp)

  return (
    <div className="pt-safe px-4 pb-8">
      <h1 className="py-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100">
        Profile
      </h1>

      {/* Level card */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-blue-500 p-6 text-white shadow-lg">
        <div className="text-sm font-bold uppercase tracking-widest text-white/80">
          Level {level}
        </div>
        <div className="mt-1 flex items-end gap-2">
          <span className="text-5xl font-extrabold">{s.xp}</span>
          <span className="mb-1 font-semibold text-white/80">XP</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/30">
          <div
            className="h-full rounded-full bg-white transition-all"
            style={{ width: `${(into / XP_PER_LEVEL) * 100}%` }}
          />
        </div>
        <div className="mt-1 text-xs font-semibold text-white/80">
          {XP_PER_LEVEL - into} XP to level {level + 1}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <StatCard
          icon={<FlameIcon className="h-6 w-6" />}
          label="Streak"
          value={`${s.streak}d`}
          color="text-orange-500"
        />
        <StatCard
          icon={<BookIcon className="h-6 w-6" />}
          label="Words"
          value={words}
          color="text-brand-500"
        />
        <StatCard
          icon={<TrophyIcon className="h-6 w-6" />}
          label="Lessons"
          value={lessons}
          color="text-emerald-500"
        />
      </div>

      {/* Daily goal */}
      <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-widest text-slate-400">
        Daily goal
      </h2>
      <div className="grid grid-cols-3 gap-2">
        {[10, 30, 50].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => s.setDailyGoal(g)}
            className={`rounded-2xl py-3 font-extrabold transition ${
              s.dailyGoal === g
                ? 'bg-duo text-white shadow-[0_4px_0_#46a302]'
                : 'bg-white text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {g} XP
          </button>
        ))}
      </div>

      {/* Settings */}
      <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-widest text-slate-400">
        Settings
      </h2>
      <div className="flex flex-col gap-2">
        <SettingRow label="Sound effects">
          <Toggle checked={s.soundOn} onChange={s.toggleSound} />
        </SettingRow>
        <SettingRow label="Dark mode">
          <Toggle checked={s.darkMode} onChange={s.toggleDarkMode} />
        </SettingRow>
      </div>

      {/* Reset */}
      {confirming ? (
        <div className="mt-6 rounded-2xl bg-rose-50 p-4 dark:bg-rose-900/30">
          <p className="font-bold text-rose-600 dark:text-rose-300">
            Delete all progress and vocabulary?
          </p>
          <div className="mt-3 flex gap-2">
            <Button color="red" onClick={reset} className="flex-1 py-2.5 text-sm">
              Yes, reset
            </Button>
            <Button
              color="slate"
              onClick={() => setConfirming(false)}
              className="flex-1 py-2.5 text-sm"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          color="slate"
          fullWidth
          className="mt-6"
          onClick={() => setConfirming(true)}
        >
          Reset progress
        </Button>
      )}

      <p className="mt-6 text-center text-xs text-slate-400">
        Short-term Spoken Chinese · Book 1 · 100% free & offline
      </p>
    </div>
  )
}
