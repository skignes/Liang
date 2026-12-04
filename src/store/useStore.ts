import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { daysBetween, localDateKey } from '../lib/date'

export const XP_PER_LEVEL = 100
export const XP_PER_ANSWER = 10

export function levelForXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

export function xpIntoLevel(xp: number): number {
  return xp % XP_PER_LEVEL
}

interface GameStore {
  xp: number
  streak: number
  lastActiveDate: string
  soundOn: boolean
  darkMode: boolean
  dailyGoal: number
  addXp: (n: number) => void
  markLessonComplete: () => void
  toggleSound: () => void
  toggleDarkMode: () => void
  setDailyGoal: (n: number) => void
  resetProgress: () => void
}

export const useStore = create<GameStore>()(
  persist(
    (set, get) => ({
      xp: 0,
      streak: 0,
      lastActiveDate: '',
      soundOn: true,
      darkMode: false,
      dailyGoal: 30,

      addXp: (n) => set((s) => ({ xp: s.xp + n })),
      markLessonComplete: () => {
        const today = localDateKey()
        const { lastActiveDate, streak } = get()
        const diff = lastActiveDate
          ? daysBetween(lastActiveDate, today)
          : Number.MAX_SAFE_INTEGER
        const newStreak = diff === 0 ? streak : diff === 1 ? streak + 1 : 1
        set({ streak: newStreak, lastActiveDate: today })
      },
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setDailyGoal: (n) => set({ dailyGoal: n }),
      resetProgress: () =>
        set({ xp: 0, streak: 0, lastActiveDate: '' }),
    }),
    { name: 'liang-store' },
  ),
)
