export default function WaterTracker({ glasses, onChange }) {
  const total = 8

  return (
    <div className="card p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <span className="serif text-sm gold-text">Water</span>
        <span className="text-xs text-muted">{glasses} / {total} glasses</span>
      </div>
      <div className="flex gap-2 justify-between">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            onClick={() => onChange(i < glasses ? i : i + 1)}
            className="flex-1 h-8 rounded-lg transition-all duration-200 border"
            style={{
              background: i < glasses ? '#1a3a5c' : 'transparent',
              borderColor: i < glasses ? '#4a9fd5' : '#2a2a2a',
            }}
            title={`${i + 1} glass${i > 0 ? 'es' : ''}`}
          >
            <span className="text-sm">{i < glasses ? '💧' : '○'}</span>
          </button>
        ))}
      </div>
      {glasses >= total && (
        <p className="text-xs text-center mt-2" style={{ color: '#4a9fd5' }}>
          Daily water goal reached
        </p>
      )}
    </div>
  )
}
