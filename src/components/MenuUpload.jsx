import { useState, useRef } from 'react'
import { getMenu, saveMenu } from '../lib/storage'
import { extractMenuFromImage, fileToBase64 } from '../lib/claudeApi'
import BottomSheet from './BottomSheet'

export default function MenuUpload({ onClose }) {
  const [current, setCurrent] = useState(getMenu())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [preview, setPreview] = useState(null)
  const [extracted, setExtracted] = useState(null)
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError(null)
    setExtracted(null)

    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)

    setLoading(true)
    try {
      const { base64, mimeType } = await fileToBase64(file)
      const data = await extractMenuFromImage(base64, mimeType)
      setExtracted(data)
    } catch (e) {
      setError('Could not extract menu. Try a clearer photo.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    const menuText = extracted?.menuText || current
    saveMenu(menuText)
    setCurrent(menuText)
    onClose()
  }

  const handleClear = () => {
    saveMenu('')
    setCurrent('')
    setExtracted(null)
    setPreview(null)
  }

  return (
    <BottomSheet title="Hotel Menu" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Upload a photo of The Springs restaurant menu. Claude will extract all dishes and use them for meal suggestions.
        </p>

        {/* Current menu status */}
        {current && !extracted && (
          <div className="card p-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-green font-medium">Menu loaded</p>
              <p className="text-xs text-muted mt-0.5 line-clamp-2">{current.slice(0, 120)}…</p>
            </div>
            <button onClick={handleClear} className="text-xs text-red shrink-0">Clear</button>
          </div>
        )}

        {/* Upload buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              fileRef.current.accept = 'image/*'
              fileRef.current.capture = 'environment'
              fileRef.current.click()
            }}
            disabled={loading}
            className="flex-1 btn-gold text-sm py-2.5 flex items-center justify-center gap-1.5"
          >
            📷 Take Photo
          </button>
          <button
            onClick={() => {
              fileRef.current.accept = 'image/*,application/pdf'
              fileRef.current.removeAttribute('capture')
              fileRef.current.click()
            }}
            disabled={loading}
            className="flex-1 btn-outline text-sm py-2.5 flex items-center justify-center gap-1.5"
          >
            🖼 Gallery / PDF
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {/* Preview */}
        {preview && (
          <div className="relative rounded-xl overflow-hidden border border-border">
            <img src={preview} alt="menu" className="w-full max-h-48 object-cover" />
            {loading && (
              <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                <p className="text-xs gold-text">Extracting menu items…</p>
              </div>
            )}
          </div>
        )}

        {error && <p className="text-sm text-red">{error}</p>}

        {/* Extracted results */}
        {extracted && !loading && (
          <div>
            <p className="text-xs text-muted uppercase tracking-wider mb-2">
              {extracted.items?.length || 0} items extracted
            </p>
            <div className="card p-3 max-h-48 overflow-y-auto space-y-1.5">
              {extracted.items?.map((item, i) => (
                <div key={i} className="flex justify-between items-start">
                  <div>
                    <span className="text-sm text-text">{item.name}</span>
                    <span className="text-xs text-muted ml-2">{item.category}</span>
                  </div>
                  <span className="text-xs gold-text shrink-0 ml-2">~{item.estimatedCalories} cal</span>
                </div>
              ))}
            </div>
            <button onClick={handleSave} className="btn-gold w-full mt-3">
              Save Menu
            </button>
          </div>
        )}

        {!extracted && current && (
          <button onClick={onClose} className="btn-gold w-full">Done</button>
        )}
      </div>
    </BottomSheet>
  )
}
