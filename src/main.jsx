import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// Schedule daily notification at 9am if permission granted
const scheduleDailyNotification = async () => {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    setupDailyReminder()
  }
}

const setupDailyReminder = () => {
  const now = new Date()
  const next9am = new Date()
  next9am.setHours(9, 0, 0, 0)
  if (now >= next9am) next9am.setDate(next9am.getDate() + 1)
  const msUntil = next9am - now
  setTimeout(() => {
    new Notification('Nutrition Journal', {
      body: 'Good morning, John. Time to plan your meals for today.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
    })
    setInterval(() => {
      new Notification('Nutrition Journal', {
        body: 'Good morning, John. Time to plan your meals for today.',
        icon: '/icon-192.png',
      })
    }, 24 * 60 * 60 * 1000)
  }, msUntil)
}

scheduleDailyNotification()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
