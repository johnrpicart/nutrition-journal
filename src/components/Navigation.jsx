export default function Navigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'today', label: 'Today', icon: '○' },
    { id: 'week', label: 'Week', icon: '▦' },
    { id: 'month', label: 'Month', icon: '⊞' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border safe-bottom z-40">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex-1 flex flex-col items-center py-3 gap-1 transition-colors"
            style={{ color: activeTab === tab.id ? '#d4a853' : '#6b6b6b' }}
          >
            <span className="text-lg leading-none">{tab.icon}</span>
            <span className="text-xs font-medium tracking-wide">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
