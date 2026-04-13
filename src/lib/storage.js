// Storage keys
const KEYS = {
  LOGS: 'nj_logs',          // { [dateKey]: { meals: {...}, water: number, burned: number } }
  MENU: 'nj_menu',          // extracted hotel menu text
  PANTRY: 'nj_pantry',      // extracted pantry items array
  SUGGESTIONS: 'nj_suggestions', // { [dateKey]: { [mealType]: [...] } }
  SETTINGS: 'nj_settings',
}

// Date key format: YYYY-MM-DD
export const dateKey = (date = new Date()) => {
  return date.toISOString().split('T')[0]
}

// --- Daily Log ---
export const getDayLog = (key = dateKey()) => {
  const all = JSON.parse(localStorage.getItem(KEYS.LOGS) || '{}')
  return all[key] || { meals: {}, water: 0, burned: 0 }
}

export const saveDayLog = (log, key = dateKey()) => {
  const all = JSON.parse(localStorage.getItem(KEYS.LOGS) || '{}')
  all[key] = log
  localStorage.setItem(KEYS.LOGS, JSON.stringify(all))
}

export const updateMeal = (mealType, mealData, key = dateKey()) => {
  const log = getDayLog(key)
  log.meals[mealType] = mealData
  saveDayLog(log, key)
}

export const updateWater = (glasses, key = dateKey()) => {
  const log = getDayLog(key)
  log.water = glasses
  saveDayLog(log, key)
}

export const updateBurned = (calories, key = dateKey()) => {
  const log = getDayLog(key)
  log.burned = calories
  saveDayLog(log, key)
}

export const getAllLogs = () => {
  return JSON.parse(localStorage.getItem(KEYS.LOGS) || '{}')
}

// --- Week helper ---
export const getWeekLogs = (referenceDate = new Date()) => {
  const all = getAllLogs()
  const result = []
  const d = new Date(referenceDate)
  d.setHours(0, 0, 0, 0)
  const dayOfWeek = d.getDay() // 0=Sun
  d.setDate(d.getDate() - dayOfWeek) // go to Sunday
  for (let i = 0; i < 7; i++) {
    const k = dateKey(d)
    result.push({ date: new Date(d), key: k, log: all[k] || { meals: {}, water: 0, burned: 0 } })
    d.setDate(d.getDate() + 1)
  }
  return result
}

export const getMonthLogs = (year, month) => {
  const all = getAllLogs()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const result = []
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day)
    const k = dateKey(d)
    result.push({ date: d, key: k, log: all[k] || null })
  }
  return result
}

// --- Hotel Menu ---
export const getMenu = () => {
  return localStorage.getItem(KEYS.MENU) || ''
}

export const saveMenu = (text) => {
  localStorage.setItem(KEYS.MENU, text)
}

// --- Pantry ---
export const getPantry = () => {
  return JSON.parse(localStorage.getItem(KEYS.PANTRY) || '[]')
}

export const savePantry = (items) => {
  localStorage.setItem(KEYS.PANTRY, JSON.stringify(items))
}

// --- AI Suggestions cache ---
export const getSuggestions = (mealType, key = dateKey()) => {
  const all = JSON.parse(localStorage.getItem(KEYS.SUGGESTIONS) || '{}')
  return all[key]?.[mealType] || null
}

export const saveSuggestions = (mealType, suggestions, key = dateKey()) => {
  const all = JSON.parse(localStorage.getItem(KEYS.SUGGESTIONS) || '{}')
  if (!all[key]) all[key] = {}
  all[key][mealType] = suggestions
  localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(all))
}

// --- Calorie helpers ---
export const getMealCalories = (log) => {
  return Object.values(log.meals || {}).reduce((sum, m) => sum + (m?.calories || 0), 0)
}

export const CALORIE_GOAL = 1500
