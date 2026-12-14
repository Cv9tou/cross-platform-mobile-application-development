// Частина мережевого шару, яку перевіряють без мережі: адреса запиту, ключ і
// таймаут. Зелений із P4 і далі зелений до кінця курсу.

// Ключ викладача, вшитий у заготовку: реєструватися нікому не треба.
// Безкоштовний план WeatherAPI: мільйон запитів на місяць, курсу вистачить.
export const WEATHERAPI_KEY = 'ddfb0c0d623f4b5aadb192437261009'

/** Скільки чекаємо відповіді, перш ніж відпустити запит. */
export const TIMEOUT_MS = 8000

/**
 * URL прогнозу. Параметр q приймає і назву міста («Kyiv»), і пару
 * «широта,довгота» («50.4501,30.5234»): форма запиту та сама, відповідь теж.
 * days=3: стільки прогнозу дає безкоштовний план, разом 72 години.
 */
export function buildForecastUrl(q: string): string {
  const params = new URLSearchParams({
    key: WEATHERAPI_KEY,
    q,
    days: '3',
  })
  return `https://api.weatherapi.com/v1/forecast.json?${params.toString()}`
}

/** URL пошуку міста за частиною назви: у відповіді масив збігів. */
export function buildSearchUrl(query: string): string {
  const params = new URLSearchParams({
    key: WEATHERAPI_KEY,
    q: query,
  })
  return `https://api.weatherapi.com/v1/search.json?${params.toString()}`
}

/**
 * Координати міста у вигляді, який розуміє q. Питати краще саме так: назва
 * неоднозначна (q=Dnipro віддає Дніпрорудне за двісті кілометрів), координати
 * ведуть туди, куди й мали.
 */
export function coordsQuery(city: { latitude: number; longitude: number }): string {
  return `${city.latitude},${city.longitude}`
}
