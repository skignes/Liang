import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './store/useStore'
import BottomNav from './components/BottomNav'
import LearnScreen from './screens/LearnScreen'
import LessonScreen from './screens/LessonScreen'
import CheckpointScreen from './screens/CheckpointScreen'
import SettingsScreen from './screens/SettingsScreen'
import ReviewScreen from './screens/ReviewScreen'
import VocabScreen from './screens/VocabScreen'

function Shell() {
  const location = useLocation()
  const isFullscreen =
    location.pathname.startsWith('/lesson/') ||
    location.pathname.startsWith('/checkpoint/')
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      <main className={`flex-1 ${isFullscreen ? '' : 'pb-24'}`}>
        <Routes>
          <Route path="/" element={<LearnScreen />} />
          <Route path="/lesson/:lessonId" element={<LessonScreen />} />
          <Route path="/checkpoint/:unitId" element={<CheckpointScreen />} />
          <Route path="/review" element={<ReviewScreen />} />
          <Route path="/vocab" element={<VocabScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isFullscreen && <BottomNav />}
    </div>
  )
}

export default function App() {
  const darkMode = useStore((s) => s.darkMode)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
