import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsStore {
  soundOn: boolean
  darkMode: boolean
  toggleSound: () => void
  toggleDarkMode: () => void
}

export const useStore = create<SettingsStore>()(
  persist(
    (set) => ({
      soundOn: true,
      darkMode: false,
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
    }),
    { name: 'liang-store' },
  ),
)
