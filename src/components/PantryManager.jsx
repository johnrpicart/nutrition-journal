import { useState, useRef } from 'react'
import { getPantry, savePantry } from '../lib/storage'
import { extractPantryFromImage, fileToBase64 } from '../lib/claudeApi'
import BottomSheet from './BottomSheet'

export default function PantryManager({ onClose }) {
  const [items, setItems] = useState(getPantry())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [newItem, setNewItem] = useState('')
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError(null)
    setLoading(true)
    try {
      const { base64, mimeType } = await fileToBase64(file)
      const data = await extractPantryFromImage(base64, mimeType)
      if (data.items?.length > 0) {
        // Merge with existing, deduplicate
        const merged = [...new Set([...items, ...data.items.map((i) => i.toLowerCase())])]
        setItems(merged)
      }
    } catch (e) {
      setError('Could not scan pantry. Add items manually below.')
    } finally {
      setLoading(false)
    }
  }

  const addItem = () => {
    const trimmed = newItem.trim().toLowerCase()
    if (!trimmed || items.includes(trimmed)) {
      setNewItem('')
      return
    }
    setItems((prev) => [...prev, trimmed])
    setNewItem('')
  }

  const removeItem = (item) => {
    setItems((prev) => prev.filter((i) => i !== item))
  }

  const handleSave = () => {
    savePantry(items)
    onClose()
  }

  return (
    <BottomSheet title="Pantry Manager" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Scan your fridge or pantry, or add items manually. Claude uses this to generate home meal options.
        </p>

        {/* Scan button */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              fileRef.current.capture = 'environment'
              fileRef.current.click()
            }}
            disabled={loading}
            className="flex-1 btn-gold text-sm py-2.5 flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                Scanning…
              </>
            ) : (
              <> 📷 Scan Fridge / Pantry</>
            )}
          </button>
          <button
            onClick={() => {
              fileRef.current.removeAttribute('capture')
              fileRef.current.click()
            }}
            disabled={loading}
            className="btn-outline text-sm py-2.5 px-3"
          >
            🖼
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {error && <p className="text-sm text-red">{error}</p>}

        {/* Manual add */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            placeholder="Add ingredient (e.g. eggs, chicken)"
            className="flex-1 bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-text focus:outline-none focus:border-gold"
          />
          <button onClick={addItem} className="btn-gold text-sm px-4 py-2.5">
            Add
          </button>
        </div>

        {/* Items list */}
        {items.length > 0 ? (
          <div>
            <p className="text-xs text-muted uppercase tracking-wider mb-2">
              {items.length} items in pantry
            </p>
            <div className="card p-3 max-h-52 overflow-y-auto">
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs border"
                    style={{ background: '#1a1a1a', borderColor: '#2a2a2a', color: '#d4a853' }}
                  >
                    <span className="capitalize">{item}</span>
                    <button
                      onClick={() => removeItem(item)}
                      className="text-muted hover:text-text leading-none ml-0.5"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted text-center py-4">No pantry items yet.</p>
        )}

        <div className="flex gap-2 pt-1">
          {items.length > 0 && (
            <button
              onClick={() => setItems([])}
              className="btn-outline text-sm py-2.5 px-4"
              style={{ color: '#e05555', borderColor: '#e05555' }}
            >
              Clear All
            </button>
          )}
          <button onClick={handleSave} className="btn-gold flex-1 text-sm py-2.5">
            Save Pantry
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
