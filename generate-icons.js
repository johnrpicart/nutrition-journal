// Run with: node generate-icons.js
// Generates placeholder PWA icons

import { createCanvas } from 'canvas'
import { writeFileSync } from 'fs'

function makeIcon(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = '#0c0c0c'
  ctx.fillRect(0, 0, size, size)

  // Gold circle
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2)
  ctx.strokeStyle = '#d4a853'
  ctx.lineWidth = size * 0.04
  ctx.stroke()

  // NJ text
  ctx.fillStyle = '#d4a853'
  ctx.font = `bold ${size * 0.28}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('NJ', size / 2, size / 2)

  return canvas.toBuffer('image/png')
}

try {
  writeFileSync('public/icon-192.png', makeIcon(192))
  writeFileSync('public/icon-512.png', makeIcon(512))
  console.log('Icons generated.')
} catch (e) {
  console.log('canvas not available, skipping icon generation. Add icons manually.')
}
