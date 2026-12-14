import { CITY_COORDS } from '../data/coords'
import { RAW_WEATHER } from '../data/fixtures'
import { USE_MOCKS } from './config'
import { mapForecast } from './mapper'
import { TIMEOUT_MS, buildForecastUrl, buildSearchUrl, coordsQuery } from './urls'
import type { CityCoord, Forecast, SearchHit, WeatherResponse } from '../types'

// Мережевий шар, зелений із P4: усі запити живуть тут, екрани про fetch не
// знають. Таймаут: AbortController на вісім секунд.
//
// Помилку WeatherAPI не кидає винятком: на поганий q він відповідає звичайним
// статусом і тілом { error: { code, message } }. Тому response.ok
// перевіряється до .json(), а текст для користувача береться з тіла:
// «No matching location found.» зрозуміліше за «HTTP 400».

async function request<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message: string } }
      throw new Error(payload.error?.message ?? `HTTP ${response.status}`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

/** Погода за одним q: назвою міста або парою «широта,довгота». */
export async function fetchWeather(q: string): Promise<WeatherResponse> {
  return request<WeatherResponse>(buildForecastUrl(q))
}

/** Пошук міста за частиною назви. Порожній масив: не помилка, а чесна
 *  відповідь «нікого не знайшли». */
export async function searchCities(query: string): Promise<SearchHit[]> {
  return request<SearchHit[]>(buildSearchUrl(query))
}

/** Прогнози всіх міст стрічки, уже нашою моделлю.
 *  USE_MOCKS = true дозволяє працювати з прикладом без мережі. */
export async function fetchForecast(): Promise<Forecast[]> {
  await delay(400) // умовна затримка мережі, щоб спінер було видно
  if (USE_MOCKS) return CITY_COORDS.map(mockForecastFor)
  return Promise.all(CITY_COORDS.map(fetchOne))
}

// Питаємо координатами, а не назвою: назва неоднозначна, а id міста в нашому
// списку має лишитися тим самим, хоч би як API назвав знайдене місце.
async function fetchOne(city: CityCoord): Promise<Forecast> {
  return mapForecast(await fetchWeather(coordsQuery(city)), city.id)
}

// Збережена відповідь для Дніпра, зсув температури для двох інших міст.
// location лишається таким, як у файлі, тому рядок «WeatherAPI знайшов» офлайн
// в усіх трьох картках однаковий. Живе тут, поки стрічка не переїде на SQLite
// у P7.
function mockForecastFor(city: CityCoord): Forecast {
  const shift = city.id === 'c-2' ? -15 : city.id === 'c-3' ? 14 : 0
  const raw: WeatherResponse = {
    ...RAW_WEATHER,
    current: {
      ...RAW_WEATHER.current,
      temp_c: shifted(RAW_WEATHER.current.temp_c, shift),
      feelslike_c: shifted(RAW_WEATHER.current.feelslike_c, shift),
    },
    forecast: {
      forecastday: RAW_WEATHER.forecast.forecastday.map((day) => ({
        ...day,
        hour: day.hour.map((hour) => ({ ...hour, temp_c: shifted(hour.temp_c, shift) })),
      })),
    },
  }
  return mapForecast(raw, city.id)
}

// Десята частка градуса: без округлення 19.4 - 15 дає 4.399999999999999.
function shifted(temperature: number, shift: number): number {
  return Math.round((temperature + shift) * 10) / 10
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
