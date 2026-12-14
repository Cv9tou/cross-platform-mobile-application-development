import { CITY_COORDS } from '../data/coords'
import { RAW_WEATHER } from '../data/fixtures'
import { USE_MOCKS } from './config'
import { mapForecast } from './mapper'
import { TIMEOUT_MS, buildForecastUrl, buildSearchUrl, coordsQuery } from './urls'
import type { CityCoord, Forecast, SearchHit, WeatherResponse } from '../types'

// Мережевий шар, зелений із P4: усі запити живуть тут, екрани про fetch
// не знають. Таймаут — AbortController на 8 секунд; помилку WeatherAPI
// віддає не винятком, а статусом і тілом { error: { code, message } }, тому
// текст беремо звідти.

export async function fetchWeather(q: string): Promise<WeatherResponse> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(buildForecastUrl(q), { signal: controller.signal })
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message: string } }
      throw new Error(payload.error?.message ?? `HTTP ${response.status}`)
    }
    return (await response.json()) as WeatherResponse
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Пошук міста: /v1/search.json. Кожен збіг несе lat і lon — саме звідси беруть
 * координати для нового рядка в CITY_COORDS. Заодно видно, як WeatherAPI
 * розуміє назву: q=Dnip для нього Дніпрорудне. «Нікого не знайшли» тут —
 * порожній масив, а не помилка.
 *
 * Пошук на екрані Explore цією функцією не користується, і це свідомо: він
 * шукає по трьохстах містах, які вже лежать у застосунку разом із погодою, бо
 * чіпи «тепло / холодно / дощ» рахуються саме з тієї погоди. У відповіді
 * search.json погоди немає зовсім.
 */
export async function searchCities(query: string): Promise<SearchHit[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(buildSearchUrl(query), { signal: controller.signal })
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message: string } }
      throw new Error(payload.error?.message ?? `HTTP ${response.status}`)
    }
    return (await response.json()) as SearchHit[]
  } finally {
    clearTimeout(timer)
  }
}

// Дві половинки докупи: запит віддає сире, мапер — наше. q — координати:
// назви WeatherAPI розуміє по-своєму, а точка одна.
async function fetchOne(city: CityCoord): Promise<Forecast> {
  const raw = await fetchWeather(coordsQuery(city))
  return mapForecast(raw, city.id)
}

/** Прогнози для трьох міст стрічки. USE_MOCKS = true — і пара живе без мережі. */
export async function fetchForecast(): Promise<Forecast[]> {
  await delay(400) // умовна затримка мережі, щоб спінер було видно
  if (USE_MOCKS) return CITY_COORDS.map(mockForecastFor)
  return Promise.all(CITY_COORDS.map(fetchOne))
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
