import { useState } from 'react'
import { updateMeal, getSuggestions, saveSuggestions, getMenu, getPantry } from '../lib/storage'
import { getMealSuggestions } from '../lib/claudeApi'
import BottomSheet from './BottomSheet'
import PhotoScanner from './PhotoScanner'

// Static fallback options per meal
const FALLBACK = {
  breakfast: [
    { name: 'Egg white omelette + avocado', calories: 320, protein: 28, carbs: 8, fat: 18, source: 'home' },
    { name: 'Greek yogurt + berries + almonds', calories: 290, protein: 22, carbs: 20, fat: 10, source: 'home' },
    { name: 'Scrambled eggs + turkey bacon + coffee', calories: 350, protein: 30, carbs: 4, fat: 20, source: 'home' },
  ],
  lunch: [
    { name: 'Grilled chicken breast salad', calories: 450, protein: 45, carbs: 12, fat: 22, source: 'hotel' },
    { name: 'Tuna lettuce wraps + cucumber', calories: 380, protein: 38, carbs: 8, fat: 16, source: 'home' },
    { name: 'Beef tenderloin + roasted vegetables', calories: 520, protein: 48, carbs: 14, fat: 24, source: 'hotel' },
  ],
  snack: [
    { name: 'Almonds + string cheese', calories: 220, protein: 14, carbs: 6, fat: 16, source: 'home' },
    { name: 'Hard boiled eggs (2) + hot sauce', calories: 180, protein: 14, carbs: 2, fat: 10, source: 'home' },
    { name: 'Protein shake + ice', calories: 160, protein: 25, carbs: 6, fat: 3, source: 'home' },
  ],
  dinner: [
    { name: 'Grilled salmon + steamed broccoli', calories: 480, protein: 52, carbs: 10, fat: 22, source: 'hotel' },
    { name: 'Chicken stir fry (no rice) + vegetables', calories: 420, protein: 44, carbs: 16, fat: 16, source: 'home' },
    { name: 'Grilled sea bass + asparagus', calories: 460, protein: 48, carbs: 8, fat: 20, source: 'hotel' },
  ],
}

const SOURCE_BADGE = {
  home: { label: '🏠 Home', bg: '#1a2e1a', border: '#2d5a2d', color: '#6fcf6f' },
  hotel: { label: '🏨 Hotel', bg: '#1a2038', border: '#2d3d6a', color: '#6f9fcf' },
  photo: { label: '📷 Photo', bg: '#2e1a2e', border: '#5a2d5a', color: '#cf6fcf' },
  manual: { label: '✏️ Manual', bg: '#2e2a1a', border: '#5a4d2d', color: '#cfc06f' },
}

export default function MealCard({ meal, logged, onUpdate }) {
  const [showSheet, setShowSheet] = useState(false)
  const [suggestions, setSuggestions] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showPhoto, setShowPhoto] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [manualName, setManualName] = useState('')
  const [manualCal, setManualCal] = useState('')

  const source = logged?.source || null
  const badge = source ? SOURCE_BADGE[source] : null

  const openSheet = () => {
    // Load cached suggestions
    const cached = getSuggestions(meal.id)
    if (cached) setSuggestions(cached)
    setShowSheet(true)
  }

  const fetchSuggestions = async () => {
    setLoading(true)
    setError(null)
    try {
      const menu = getMenu()
      const pantry = getPantry()
      const results = await getMealSuggestions(meal.label, menu, pantry)
      setSuggestions(results)
      saveSuggestions(meal.id, results)
    } catch (e) {
      setError('Could not get AI suggestions. Check your API key.')
      setSuggestions(FALLBACK[meal.id])
    } finally {
      setLoading(false)
    }
  }

  const logMeal = (option, source) => {
    updateMeal(meal.id, { ...option, source, loggedAt: new Date().toISOString() })
    setShowSheet(false)
    onUpdate()
  }

  const handleManualSave = () => {
    const cal = parseInt(manualCal, 10)
    if (!manualName.trim() || isNaN(cal)) return
    logMeal({ name: manualName.trim(), calories: cal, protein: 0, carbs: 0, fat: 0 }, 'manual')
    setManualName('')
    setManualCal('')
    setShowManual(false)
  }

  const handlePhotoDone = (scanResult) => {
    logMeal(
      {
        name: scanResult.items?.map((i) => i.name).join(', ') || 'Scanned meal',
        calories: scanResult.totalCalories || 0,
        protein: scanResult.protein || 0,
        carbs: scanResult.carbs || 0,
        fat: scanResult.fat || 0,
        photo: scanResult.photo || null,
        items: scanResult.items || [],
      },
      'photo'
    )
    setShowPhoto(false)
  }

  const displaySuggestions = suggestions || FALLBACK[meal.id]

  return (
    <>
      {/* Card */}
      <div
        className="card p-4 active:opacity-90 transition-opacity cursor-pointer"
        onClick={logged ? undefined : openSheet}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl leading-none">{meal.icon}</span>
            <div>
              <p className="font-semibold text-text text-sm">{meal.label}</p>
              <p className="text-xs text-muted">{meal.time}</p>
            </div>
          </div>

          {logged ? (
            <div className="flex items-center gap-2">
              {logged.photo && (
                <img
                  src={logged.photo}
                  alt="meal"
                  className="w-10 h-10 rounded-lg object-cover border border-border"
                />
              )}
              <div className="text-right">
                <p className="text-sm font-bold gold-text">{logged.calories} cal</p>
                <p className="text-xs text-muted">{logged.protein}g protein</p>
              </div>
            </div>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); openSheet() }}
              className="btn-outline text-xs py-1.5 px-3"
            >
              Log
            </button>
          )}
        </div>

        {/* Logged meal name + source badge */}
        {logged && (
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-2">
            <p className="text-xs text-text-dim flex-1 truncate">{logged.name}</p>
            {badge && (
              <span
                className="text-xs px-2 py-0.5 rounded-full border shrink-0"
                style={{ background: badge.bg, borderColor: badge.border, color: badge.color }}
              >
                {badge.label}
              </span>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); openSheet() }}
              className="text-xs text-muted hover:text-text transition-colors shrink-0"
            >
              Edit
            </button>
          </div>
        )}
      </div>

      {/* Logging sheet */}
      {showSheet && !showPhoto && !showManual && (
        <BottomSheet title={`Log ${meal.label}`} onClose={() => setShowSheet(false)} noPad>
          <div className="px-5 py-4 pb-8 safe-bottom">
            {/* Quick actions */}
            <div className="flex gap-2 mb-5">
              <button
                onClick={fetchSuggestions}
                disabled={loading}
                className="flex-1 btn-gold text-sm py-2.5"
              >
                {loading ? 'Getting suggestions…' : '✨ AI Suggestions'}
              </button>
              <button
                onClick={() => setShowPhoto(true)}
                className="btn-outline text-sm py-2.5 px-4"
              >
                📷
              </button>
              <button
                onClick={() => setShowManual(true)}
                className="btn-outline text-sm py-2.5 px-4"
              >
                ✏️
              </button>
            </div>

            {error && (
              <p className="text-xs text-red mb-3 text-center">{error}</p>
            )}

            {/* Suggestions list */}
            <p className="text-xs text-muted uppercase tracking-wider mb-3">
              {suggestions ? 'AI Suggestions' : 'Fallback Options'}
            </p>
            <div className="space-y-3">
              {displaySuggestions.map((option, i) => {
                const src = option.source || 'home'
                const b = SOURCE_BADGE[src]
                return (
                  <button
                    key={i}
                    onClick={() => logMeal(option, src)}
                    className="w-full card p-4 text-left active:opacity-80 transition-opacity"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text mb-0.5 truncate">{option.name}</p>
                        {option.description && (
                          <p className="text-xs text-muted mb-1.5 line-clamp-1">{option.description}</p>
                        )}
                        <div className="flex gap-3 text-xs text-muted">
                          <span>{option.protein}g protein</span>
                          <span>{option.carbs}g carbs</span>
                          <span>{option.fat}g fat</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-base font-bold gold-text">{option.calories}</span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full border"
                          style={{ background: b.bg, borderColor: b.border, color: b.color }}
                        >
                          {b.label}
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Photo scanner */}
      {showPhoto && (
        <PhotoScanner
          mealLabel={meal.label}
          onDone={handlePhotoDone}
          onClose={() => setShowPhoto(false)}
        />
      )}

      {/* Manual entry */}
      {showManual && (
        <BottomSheet title="Manual Entry" onClose={() => setShowManual(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-muted mb-2 uppercase tracking-wider">Meal Name</label>
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="e.g. Chicken breast salad"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-2 uppercase tracking-wider">Calories</label>
              <input
                type="number"
                value={manualCal}
                onChange={(e) => setManualCal(e.target.value)}
                placeholder="e.g. 450"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text focus:outline-none focus:border-gold"
              />
            </div>
            <button onClick={handleManualSave} className="btn-gold w-full">Log Meal</button>
          </div>
        </BottomSheet>
      )}
    </>
  )
}
