import { CALORIE_GOAL } from '../lib/storage'

export default function CalorieDashboard({ eaten, burned, onEditBurned }) {
  const net = eaten - burned
  const pct = Math.min((eaten / CALORIE_GOAL) * 100, 100)
  const isOver = pct >= 95
  const isDeficit = net < 0

  const barColor = isOver ? '#e05555' : pct >= 80 ? '#d4a853' : '#4caf7d'

  return (
    <div className="card p-5 mb-4">
      {/* Stats row */}
      <div className="flex justify-between items-start mb-5">
        <Stat label="Eaten" value={eaten} unit="cal" color="#f0ece4" />
        <Stat label="Burned" value={burned} unit="cal" color="#4caf7d" onTap={onEditBurned} />
        <NetStat net={net} isDeficit={isDeficit} />
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${pct}%`, background: barColor }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-muted">{Math.round(pct)}% of goal</span>
          <span className="text-xs text-muted">{CALORIE_GOAL} cal goal</span>
        </div>
      </div>

      {/* Status message */}
      {eaten > 0 && (
        <p
          className="text-xs mt-2 text-center font-medium"
          style={{ color: isDeficit ? '#4caf7d' : isOver ? '#e05555' : '#d4a853' }}
        >
          {isDeficit
            ? `${Math.abs(net)} cal deficit — on track`
            : isOver
            ? `${net} cal over goal — adjust meals`
            : `${CALORIE_GOAL - net} cal remaining`}
        </p>
      )}
    </div>
  )
}

function Stat({ label, value, unit, color, onTap }) {
  return (
    <div className="flex flex-col items-center gap-1" onClick={onTap} style={{ cursor: onTap ? 'pointer' : 'default' }}>
      <span className="text-2xl font-bold tabular-nums" style={{ color }}>
        {value}
      </span>
      <span className="text-xs text-muted uppercase tracking-wider">{label}</span>
      {onTap && <span className="text-xs gold-text">tap to edit</span>}
    </div>
  )
}

function NetStat({ net, isDeficit }) {
  const color = isDeficit ? '#4caf7d' : net === 0 ? '#9a9a9a' : '#e05555'
  const sign = net > 0 ? '+' : ''
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-2xl font-bold tabular-nums" style={{ color }}>
        {sign}{net}
      </span>
      <span className="text-xs text-muted uppercase tracking-wider">Net</span>
      <span className="text-xs" style={{ color }}>
        {isDeficit ? 'deficit' : 'surplus'}
      </span>
    </div>
  )
}
