import type { City } from '../types'

// Зелений із P5: filter збігається з cityCondition(city) ('all' пропускає
// всіх), query: підрядок без регістру в імені; обидві умови разом.

export type CityFilter = 'all' | 'warm' | 'cold' | 'rain'

export type Filters = { query: string; filter: CityFilter }

export const INITIAL_FILTERS: Filters = { query: '', filter: 'all' }

/** ДАНО, готове: місто в одну з трьох категорій погоди. Рядок умови
 *  приходить від WeatherAPI словами: мапер їх не перекладає, температура:
 *  у градусах.
 *  Дощ має пріоритет над температурою: Харків із 30° і «Heavy rain» належить до
 *  'rain', а не 'warm'. Так задумано, і в даних таких міст 52 із 300, тож
 *  питання «чому тепле місто в дощі» прилетить обов'язково. */
export function cityCondition(city: City): Exclude<CityFilter, 'all'> {
  if (/rain|drizzle|shower|thunder/i.test(city.condition)) return 'rain'
  return city.temperature >= 20 ? 'warm' : 'cold'
}

export function applyFilters(cities: City[], filters: Filters): City[] {
  const q = filters.query.toLowerCase()
  return cities.filter((c) => {
    const weatherOk = filters.filter === 'all' || cityCondition(c) === filters.filter
    const queryOk = q === '' || c.name.toLowerCase().includes(q)
    return weatherOk && queryOk
  })
}
