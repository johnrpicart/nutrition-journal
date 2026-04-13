// Claude API via Anthropic SDK (browser-compatible via fetch)
// API key stored in .env as VITE_ANTHROPIC_API_KEY

const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'

const getKey = () => {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!key) throw new Error('Missing VITE_ANTHROPIC_API_KEY in environment')
  return key
}

const callClaude = async (messages, systemPrompt, maxTokens = 1024) => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': getKey(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Claude API error ${res.status}: ${err}`)
  }
  const data = await res.json()
  return data.content[0].text
}

// --- System prompts ---
const NUTRITION_SYSTEM = `You are a personal nutritionist for John Picart, a hotel manager in La Fortuna, Costa Rica.
Goal: lose weight fast. Daily target: 1,400–1,600 calories, high protein, low carb.
Meal schedule: Breakfast 9am, Lunch 12:30pm, Snack 3:30pm, Dinner 6:30pm.
John eats both at home and at The Springs Resort hotel restaurants.
Activity level: mostly sedentary (desk job).
Always return ONLY valid JSON — no markdown, no explanation.`

// --- Meal suggestions ---
export const getMealSuggestions = async (mealType, menuText, pantryItems) => {
  const pantryStr = pantryItems.length > 0 ? pantryItems.join(', ') : 'not specified'
  const menuStr = menuText || 'not available'

  const prompt = `Generate exactly 3 meal suggestions for ${mealType}.

Hotel menu available: ${menuStr}

Home pantry items: ${pantryStr}

Return JSON in this exact format:
{
  "suggestions": [
    {
      "name": "Meal name",
      "calories": 000,
      "protein": 00,
      "carbs": 00,
      "fat": 00,
      "source": "home" or "hotel",
      "description": "brief 1-line description"
    }
  ]
}

Rules:
- Mix home and hotel options when possible
- Keep total calories 300-500 for breakfast/snack, 400-600 for lunch/dinner
- Prioritize high protein, low carb
- Be realistic about what's available`

  const text = await callClaude([{ role: 'user', content: prompt }], NUTRITION_SYSTEM, 800)
  const parsed = JSON.parse(text)
  return parsed.suggestions
}

// --- Plate photo scanner ---
export const scanPlatePhoto = async (base64Image, mimeType = 'image/jpeg') => {
  const prompt = `Analyze this photo of a meal/plate. Identify each food item visible and estimate calories.

Return JSON in this exact format:
{
  "items": [
    { "name": "Food item", "portion": "estimated portion", "calories": 000 }
  ],
  "totalCalories": 000,
  "protein": 00,
  "carbs": 00,
  "fat": 00,
  "notes": "brief note if relevant"
}

Be accurate with portions. If uncertain, err on the side of slightly higher calories.`

  const text = await callClaude(
    [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: base64Image } },
          { type: 'text', text: prompt },
        ],
      },
    ],
    NUTRITION_SYSTEM,
    600
  )
  return JSON.parse(text)
}

// --- Hotel menu extraction ---
export const extractMenuFromImage = async (base64Image, mimeType = 'image/jpeg') => {
  const prompt = `Extract all menu items from this hotel/restaurant menu image.

Return JSON in this exact format:
{
  "menuText": "Appetizers:\\nItem name - description - price\\n\\nMains:\\nItem name - description - price\\n...",
  "items": [
    { "name": "Item name", "category": "category", "estimatedCalories": 000, "description": "brief description" }
  ]
}

Include all visible dishes, drinks, and their descriptions.`

  const text = await callClaude(
    [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: base64Image } },
          { type: 'text', text: prompt },
        ],
      },
    ],
    NUTRITION_SYSTEM,
    1500
  )
  return JSON.parse(text)
}

// --- Pantry extraction from photo ---
export const extractPantryFromImage = async (base64Image, mimeType = 'image/jpeg') => {
  const prompt = `Look at this photo of a fridge, pantry, or food storage area. List all identifiable food items.

Return JSON in this exact format:
{
  "items": ["item1", "item2", "item3"]
}

List individual ingredients and foods, not brand names when possible.`

  const text = await callClaude(
    [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: base64Image } },
          { type: 'text', text: prompt },
        ],
      },
    ],
    NUTRITION_SYSTEM,
    400
  )
  return JSON.parse(text)
}

// Convert file to base64
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      const base64 = result.split(',')[1]
      resolve({ base64, mimeType: file.type })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
