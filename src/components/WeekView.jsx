import { getWeekLogs, getMealCalories, CALORIE_GOAL } from '../lib/storage'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MEAL_ICONS = { breakfast: '☀️', lunch: '🥗', snack: '🍎', dinner: '🍽' }
const SOURCE_COLORS = { home: '#4caf7d', hotel: '#4a9fd5', photo: '#cf6fcf', manual: '#cfc06f' }

export default function WeekView() {
  const days = getWeekLogs()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const totalEaten = days.reduce((s, d) => s + getMealCalories(d.log), 0)
  const totalBurned = days.reduce((s, d) => s + (d.log.burned || 0), 0)
  const trackedDays = days.filter((d) => Object.keys(d.log.meals).length > 0).length

  return (
    <div className="px-4 py-4">
      <h2 className="serif text-lg gold-text mb-1">This Week</h2>
      <p className="text-xs text-muted mb-5">
        {days[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
        {days[6].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </p>

      {/* Weekly summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <SummaryCard label="Total Eaten" value={`${totalEaten}`} unit="cal" />
        <SummaryCard label="Total Burned" value={`${totalBurned}`} unit="cal" color="#4caf7d" />
        <SummaryCard label="Days Tracked" value={`${trackedDays}`} unit="/ 7" />
      </div>

      {/* Day rows */}
      <div className="space-y-3">
        {days.map(({ date, key, log }) => {
          const eaten = getMealCalories(log)
          const burned = log.burned || 0
          const net = eaten - burned
          const pct = Math.min((eaten / CALORIE_GOAL) * 100, 100)
          const isToday = date.getTime() === today.getTime()
          const isFuture = date > today
          const hasData = Object.keys(log.meals).length > 0
          const barColor = pct >= 95 ? '#e05555' : pct >= 80 ? '#d4a853' : '#4caf7d'

          return (
            <div
              key={key}
              className="card p-4"
              style={isToday ? { borderColor: '#d4a853' } : {}}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: isToday ? '#d4a853' : '#f0ece4' }}
                  >
                    {DAY_LABELS[date.getDay()]}
                  </span>
                  <span className="text-xs text-muted">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  {isToday && (
                    <span className="text-xs gold-text border border-gold rounded-full px-1.5 py-0.5">
                      today
                    </span>
                  )}
                </div>
                {!isFuture && hasData && (
                  <div className="text-right">
                    <span className="text-sm font-bold tabular-nums" style={{ color: net < 0 ? '#4caf7d' : '#f0ece4' }}>
                      {eaten} cal
                    </span>
                    {burned > 0 && (
                      <span className="text-xs text-muted ml-1.5">−{burned}</span>
                    )}
                  </div>
                )}
                {(isFuture || !hasData) && (
                  <span className="text-xs text-muted">—</span>
                )}
              </div>

              {!isFuture && hasData && (
                <>
                  {/* Progress bar */}
                  <div className="progress-track mb-2">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
                  </div>

                  {/* Meal tags */}
                  <div className="flex gap-1.5 flex-wrap">
                    {['breakfast', 'lunch', 'snack', 'dinner'].map((mealId) => {
                      const m = log.meals[mealId]
                      if (!m) return (
                        <span key={mealId} className="text-xs text-muted border border-border rounded-full px-2 py-0.5">
                          {MEAL_ICONS[mealId]}
                        </span>
                      )
                      const src = m.source || 'home'
                      return (
                        <span
                          key={mealId}
                          className="text-xs rounded-full px-2 py-0.5 border"
                          style={{
                            color: SOURCE_COLORS[src] || '#9a9a9a',
                            borderColor: SOURCE_COLORS[src] || '#2a2a2a',
                            background: `${SOURCE_COLORS[src]}15` || 'transparent',
                          }}
                          title={m.name}
                        >
                          {MEAL_ICONS[mealId]} {m.calories}
                        </span>
                      )
                    })}
                  </div>
                </>
              )}

              {!isFuture && !hasData && (
                <p className="text-xs text-muted">No meals logged</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function SummaryCard({ label, value, unit, color = '#d4a853' }) {
  return (
    <div className="card p-3 text-center">
      <p className="text-lg font-bold tabular-nums" style={{ color }}>{value}</p>
      <p className="text-xs text-muted">{unit}</p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  )
}
