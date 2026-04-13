import { useState, useEffect, useCallback } from 'react'
import {
  getDayLog, updateWater, updateBurned, getMealCalories, dateKey
} from '../lib/storage'
import CalorieDashboard from './CalorieDashboard'
import WaterTracker from './WaterTracker'
import MealCard from './MealCard'
import BottomSheet from './BottomSheet'

const MEALS = [
  { id: 'breakfast', label: 'Breakfast', time: '9:00 AM', icon: '☀️' },
  { id: 'lunch', label: 'Lunch', time: '12:30 PM', icon: '🥗' },
  { id: 'snack', label: 'Snack', time: '3:30 PM', icon: '🍎' },
  { id: 'dinner', label: 'Dinner', time: '6:30 PM', icon: '🍽' },
]

export default function TodayView() {
  const [log, setLog] = useState(() => getDayLog())
  const [showBurnedEditor, setShowBurnedEditor] = useState(false)
  const [burnedInput, setBurnedInput] = useState('')

  const today = new Date()
  const dayLabel = today.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  })

  const reload = useCallback(() => setLog(getDayLog()), [])

  const eaten = getMealCalories(log)
  const burned = log.burned || 0

  const handleWater = (n) => {
    updateWater(n)
    reload()
  }

  const handleBurnedSave = () => {
    const val = parseInt(burnedInput, 10)
    if (!isNaN(val) && val >= 0) {
      updateBurned(val)
      reload()
    }
    setShowBurnedEditor(false)
    setBurnedInput('')
  }

  const handleMealUpdate = () => reload()

  return (
    <div className="px-4 py-4">
      {/* Date */}
      <p className="text-muted text-sm mb-4">{dayLabel}</p>

      {/* Calorie dashboard */}
      <CalorieDashboard
        eaten={eaten}
        burned={burned}
        onEditBurned={() => {
          setBurnedInput(String(burned || ''))
          setShowBurnedEditor(true)
        }}
      />

      {/* Water tracker */}
      <WaterTracker glasses={log.water || 0} onChange={handleWater} />

      {/* Meal cards */}
      <div className="space-y-3">
        {MEALS.map((meal) => (
          <MealCard
            key={meal.id}
            meal={meal}
            logged={log.meals[meal.id] || null}
            onUpdate={handleMealUpdate}
          />
        ))}
      </div>

      {/* Burned calories editor */}
      {showBurnedEditor && (
        <BottomSheet
          title="Apple Watch — Active Energy"
          onClose={() => setShowBurnedEditor(false)}
        >
          <p className="text-sm text-muted mb-4">
            Open Apple Health on your iPhone, check Active Energy for today, and enter it below.
          </p>
          <div className="mb-4">
            <label className="block text-xs text-muted mb-2 uppercase tracking-wider">Calories Burned</label>
            <input
              type="number"
              value={burnedInput}
              onChange={(e) => setBurnedInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleBurnedSave()}
              placeholder="e.g. 320"
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text text-lg text-center tabular-nums focus:outline-none focus:border-gold"
              autoFocus
            />
          </div>
          <button onClick={handleBurnedSave} className="btn-gold w-full">
            Save
          </button>
        </BottomSheet>
      )}
    </div>
  )
}
