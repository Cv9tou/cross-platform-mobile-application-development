// Частина мережевого шару: адреси запитів і таймаут. Зелений із P4 — далі до
// кінця курсу.

// Ключ викладача, вшитий у заготовку: реєструватися нічого не треба.
export const WEATHERAPI_KEY = 'ddfb0c0d623f4b5aadb192437261009'

/** Скільки чекаємо відповіді, перш ніж відпустити запит. */
export const TIMEOUT_MS = 8000

/** q приймає і назву міста, і рядок «широта,довгота». Стрічка питає погоду
 *  координатами: назви WeatherAPI розуміє по-своєму, а точка на карті одна. */
export function coordsQuery(c: { latitude: number; longitude: number }): string {
  return `${c.latitude},${c.longitude}`
}

/** URL прогнозу — форма з документації WeatherAPI, L4 · 5. q приймає і назву
 *  міста, і рядок «широта,довгота»; days=3 — стільки дає безкоштовний план. */
export function buildForecastUrl(q: string): string {
  const params = new URLSearchParams({
    key: WEATHERAPI_KEY,
    q,
    days: '3',
  })
  return `https://api.weatherapi.com/v1/forecast.json?${params.toString()}`
}

/** URL пошуку міста — той самий ключ, інший ендпойнт. Відповідь — масив
 *  збігів; порожній масив означає «нікого не знайшли». */
export function buildSearchUrl(query: string): string {
  const params = new URLSearchParams({ key: WEATHERAPI_KEY, q: query })
  return `https://api.weatherapi.com/v1/search.json?${params.toString()}`
}
