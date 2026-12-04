import { useState } from 'react'
import { useStore } from '../store/useStore'
import { db } from '../db/db'
import { Button } from '../components/Button'
import { MoonIcon, SpeakerIcon } from '../components/Icons'
import type { ReactNode } from 'react'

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
  icon,
  label,
  children,
}: {
  icon?: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
      <div className="flex items-center gap-3">
        {icon && <span className="text-slate-400">{icon}</span>}
        <span className="font-bold text-slate-700 dark:text-slate-200">{label}</span>
      </div>
      {children}
    </div>
  )
}

export default function SettingsScreen() {
  const s = useStore()
  const [confirming, setConfirming] = useState(false)

  function reset() {
    void db.progress.clear()
    void db.srs.clear()
    void db.checkpoints.clear()
    s.resetProgress()
    setConfirming(false)
  }

  return (
    <div className="pt-safe px-4 pb-8">
      <h1 className="py-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100">
        Settings
      </h1>

      <div className="flex flex-col gap-2">
        <SettingRow
          icon={<SpeakerIcon className="h-5 w-5" />}
          label="Sound effects"
        >
          <Toggle checked={s.soundOn} onChange={s.toggleSound} />
        </SettingRow>
        <SettingRow
          icon={<MoonIcon className="h-5 w-5" />}
          label="Dark mode"
        >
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

      <div className="mt-8 text-center text-xs leading-relaxed text-slate-400">
        <p>Short-term Spoken Chinese · Book 1</p>
        <p>100% free &amp; offline · Stroke data by hanzi-writer</p>
      </div>
    </div>
  )
}
