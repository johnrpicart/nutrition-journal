import { useState, useRef } from 'react'
import { scanPlatePhoto, fileToBase64 } from '../lib/claudeApi'
import BottomSheet from './BottomSheet'

export default function PhotoScanner({ mealLabel, onDone, onClose }) {
  const [preview, setPreview] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError(null)
    setResult(null)

    // Preview
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)

    // Scan
    setScanning(true)
    try {
      const { base64, mimeType } = await fileToBase64(file)
      const scanData = await scanPlatePhoto(base64, mimeType)
      const previewUrl = `data:${mimeType};base64,${base64}`
      setResult({ ...scanData, photo: previewUrl })
    } catch (e) {
      setError('Scan failed. Please try again or enter manually.')
    } finally {
      setScanning(false)
    }
  }

  const handleInputChange = (e) => handleFile(e.target.files[0])

  const handleLog = () => {
    if (result) onDone(result)
  }

  return (
    <BottomSheet title={`Scan Plate — ${mealLabel}`} onClose={onClose}>
      {/* Photo capture */}
      {!preview && (
        <div className="space-y-3">
          <button
            onClick={() => {
              fileRef.current.accept = 'image/*'
              fileRef.current.capture = 'environment'
              fileRef.current.click()
            }}
            className="btn-gold w-full flex items-center justify-center gap-2"
          >
            <span>📷</span> Take Photo
          </button>
          <button
            onClick={() => {
              fileRef.current.accept = 'image/*'
              fileRef.current.removeAttribute('capture')
              fileRef.current.click()
            }}
            className="btn-outline w-full flex items-center justify-center gap-2"
          >
            <span>🖼</span> Choose from Library
          </button>
          <p className="text-xs text-muted text-center">
            Photo is analyzed locally by Claude AI and never stored on servers.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInputChange}
          />
        </div>
      )}

      {/* Preview + scanning state */}
      {preview && (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-border">
            <img src={preview} alt="plate" className="w-full max-h-56 object-cover" />
            {scanning && (
              <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                <p className="text-xs gold-text">Analyzing with Claude AI…</p>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-red text-center">{error}</p>}

          {result && !scanning && (
            <div>
              {/* Items breakdown */}
              <p className="text-xs text-muted uppercase tracking-wider mb-2">Items Detected</p>
              <div className="space-y-1.5 mb-4">
                {result.items?.map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-1.5 border-b border-border/50">
                    <div>
                      <span className="text-sm text-text">{item.name}</span>
                      {item.portion && (
                        <span className="text-xs text-muted ml-2">({item.portion})</span>
                      )}
                    </div>
                    <span className="text-sm gold-text font-medium">{item.calories} cal</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="card p-3 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-text">Total</span>
                  <span className="text-lg font-bold gold-text">{result.totalCalories} cal</span>
                </div>
                <div className="flex gap-4 text-xs text-muted">
                  <span>{result.protein}g protein</span>
                  <span>{result.carbs}g carbs</span>
                  <span>{result.fat}g fat</span>
                </div>
                {result.notes && (
                  <p className="text-xs text-muted mt-2 italic">{result.notes}</p>
                )}
              </div>

              <button onClick={handleLog} className="btn-gold w-full">
                Log This Meal
              </button>
            </div>
          )}

          {!scanning && !result && !error && (
            <button
              onClick={() => { setPreview(null); setResult(null) }}
              className="btn-outline w-full"
            >
              Try Again
            </button>
          )}

          {(scanning || result) && (
            <button
              onClick={() => { setPreview(null); setResult(null); setError(null) }}
              className="btn-ghost w-full text-sm"
            >
              Retake Photo
            </button>
          )}
        </div>
      )}
    </BottomSheet>
  )
}
