import { useEffect } from 'react'

export default function BottomSheet({ title, onClose, children, noPad = false }) {
  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet-content">
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Title bar */}
        {title && (
          <div className="flex items-center justify-between px-5 py-3 border-b border-border">
            <h2 className="serif text-lg gold-text">{title}</h2>
            <button onClick={onClose} className="btn-ghost text-xl leading-none">✕</button>
          </div>
        )}

        {/* Content */}
        <div className={noPad ? '' : 'px-5 py-4 pb-8 safe-bottom'}>
          {children}
        </div>
      </div>
    </>
  )
}
