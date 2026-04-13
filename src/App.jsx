import { useState, useEffect } from 'react'
import TodayView from './components/TodayView'
import WeekView from './components/WeekView'
import MonthView from './components/MonthView'
import Navigation from './components/Navigation'
import MenuUpload from './components/MenuUpload'
import PantryManager from './components/PantryManager'

export default function App() {
  const [activeTab, setActiveTab] = useState('today')
  const [showMenu, setShowMenu] = useState(false)
  const [showPantry, setShowPantry] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // Request notification permission on first load
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      setTimeout(() => Notification.requestPermission(), 3000)
    }
  }, [])

  const handleDataUpdate = () => setRefreshKey((k) => k + 1)

  return (
    <div className="flex flex-col min-h-dvh bg-bg text-text">
      {/* Header */}
      <header className="px-5 pt-safe-top pb-3 flex items-center justify-between border-b border-border sticky top-0 bg-bg z-40">
        <h1 className="serif text-xl gold-text tracking-wide">Nutrition Journal</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowPantry(true)}
            className="btn-ghost text-xl"
            title="Pantry"
          >
            🥦
          </button>
          <button
            onClick={() => setShowMenu(true)}
            className="btn-ghost text-xl"
            title="Hotel Menu"
          >
            🏨
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'today' && <TodayView key={refreshKey} />}
        {activeTab === 'week' && <WeekView key={refreshKey} />}
        {activeTab === 'month' && <MonthView key={refreshKey} />}
      </main>

      {/* Bottom navigation */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Sheets */}
      {showMenu && (
        <MenuUpload onClose={() => { setShowMenu(false); handleDataUpdate() }} />
      )}
      {showPantry && (
        <PantryManager onClose={() => { setShowPantry(false); handleDataUpdate() }} />
      )}
    </div>
  )
}
