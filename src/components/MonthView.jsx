import { useState } from 'react'
import { getMonthLogs, getMealCalories, CALORIE_GOAL } from '../lib/storage'

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function getDayStatus(log) {
  if (!log) return 'empty'
  const eaten = getMealCalories(log)
  const mealCount = Object.keys(log.meals).length
  if (mealCount === 0) return 'empty'
  if (mealCount === 4 && eaten <= CALORIE_GOAL * 1.05) return 'perfect'
  if (mealCount >= 2) return 'partial'
  return 'logged'
}

const STATUS_STYLE = {
  empty: { bg: 'transparent', text: '#6b6b6b', border: 'transparent' },
  logged: { bg: '#1a2a1a', text: '#9a9a9a', border: '#2d3a2d' },
  partial: { bg: '#2a2010', text: '#d4a853', border: '#4a3820' },
  perfect: { bg: '#0f2a0f', text: '#4caf7d', border: '#1a4a1a' },
}

export default function MonthView() {
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const days = getMonthLogs(viewYear, viewMonth)
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay()

  // Monthly stats
  const trackedDays = days.filter((d) => d.log && Object.keys(d.log.meals).length > 0)
  const perfectDays = days.filter((d) => getDayStatus(d.log) === 'perfect')
  const totalEaten = trackedDays.reduce((s, d) => s + getMealCalories(d.log), 0)
  const totalBurned = trackedDays.reduce((s, d) => s + (d.log?.burned || 0), 0)
  const avgCalories = trackedDays.length > 0 ? Math.round(totalEaten / trackedDays.length) : 0

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1) }
    else setViewMonth((m) => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1) }
    else setViewMonth((m) => m + 1)
  }

  // Build calendar grid (padded)
  const totalCells = Math.ceil((firstDayOfWeek + days.length) / 7) * 7
  const cells = []
  for (let i = 0; i < totalCells; i++) {
    const dayIndex = i - firstDayOfWeek
    if (dayIndex < 0 || dayIndex >= days.length) {
      cells.push(null)
    } else {
      cells.push(days[dayIndex])
    }
  }

  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  return (
    <div className="px-4 py-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-5">
        <button onClick={prevMonth} className="btn-ghost text-xl px-2">‹</button>
        <div className="text-center">
          <h2 className="serif text-lg gold-text">{MONTH_NAMES[viewMonth]}</h2>
          <p className="text-xs text-muted">{viewYear}</p>
        </div>
        <button onClick={nextMonth} className="btn-ghost text-xl px-2">›</button>
      </div>

      {/* Monthly stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard label="Days Tracked" value={trackedDays.length} />
        <StatCard label="Perfect Days" value={perfectDays.length} color="#4caf7d" />
        <StatCard label="Avg Calories" value={avgCalories} unit="cal/day" />
        <StatCard label="Total Burned" value={totalBurned} unit="cal" color="#4caf7d" />
      </div>

      {/* Legend */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <LegendItem color="#4caf7d" label="Perfect (4/4 meals)" />
        <LegendItem color="#d4a853" label="Partial" />
        <LegendItem color="#9a9a9a" label="Logged" />
      </div>

      {/* Day name headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs text-muted py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />
          const isToday = cell.key === todayKey
          const status = getDayStatus(cell.log)
          const style = STATUS_STYLE[status]
          const eaten = cell.log ? getMealCalories(cell.log) : 0

          return (
            <div
              key={cell.key}
              className="aspect-square rounded-xl flex flex-col items-center justify-center border transition-all"
              style={{
                background: style.bg,
                borderColor: isToday ? '#d4a853' : style.border,
                boxShadow: isToday ? '0 0 0 1px #d4a853' : 'none',
              }}
            >
              <span
                className="text-sm font-semibold leading-none"
                style={{ color: isToday ? '#d4a853' : style.text }}
              >
                {cell.date.getDate()}
              </span>
              {eaten > 0 && (
                <span className="text-[9px] mt-0.5" style={{ color: style.text }}>
                  {eaten}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Bottom stats */}
      <div className="mt-5 card p-4">
        <p className="text-xs text-muted uppercase tracking-wider mb-3">Month Summary</p>
        <div className="space-y-2">
          <StatRow label="Total calories eaten" value={`${totalEaten.toLocaleString()} cal`} />
          <StatRow label="Total calories burned" value={`${totalBurned.toLocaleString()} cal`} />
          <StatRow label="Net calories" value={`${(totalEaten - totalBurned).toLocaleString()} cal`} />
          <StatRow label="Days on track (≤1,500)" value={days.filter((d) => {
            const e = d.log ? getMealCalories(d.log) : 0
            return e > 0 && e <= CALORIE_GOAL
          }).length + ' days'} />
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, unit, color = '#d4a853' }) {
  return (
    <div className="card p-3">
      <p className="text-xl font-bold tabular-nums" style={{ color }}>{value}</p>
      {unit && <p className="text-xs text-muted">{unit}</p>}
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
      <span className="text-xs text-muted">{label}</span>
    </div>
  )
}

function StatRow({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-medium text-text">{value}</span>
    </div>
  )
}
