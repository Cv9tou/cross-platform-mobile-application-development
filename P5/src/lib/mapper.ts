import type { Forecast, Hour, WeatherResponse } from '../types'

// Розв'язок P4, TODO(2): дві роботи мапера. Перша — розгорнути вкладене в
// плоске: у відповіді три дні, у кожному свої 24 години, а екрану потрібна
// одна стрічка з 72. Друга — доклеїти протокол до адреси іконки. Сирі поля
// далі цього файлу не проходять.

export function iconUrl(icon: string): string {
  return `https:${icon}`
}

export function mapForecast(raw: WeatherResponse, id: string): Forecast {
  const hours: Hour[] = raw.forecast.forecastday.flatMap((day) =>
    day.hour.map((hour) => ({
      time: hour.time,
      temperature: hour.temp_c,
      condition: hour.condition.text,
      icon: iconUrl(hour.condition.icon),
    })),
  )

  return {
    id,
    // name і country — від API, а не з нашого списку: за координатами він
    // віддає найближчий район, і картка показує це окремим рядком під нашою
    // назвою міста.
    name: raw.location.name,
    country: raw.location.country,
    current: {
      temperature: raw.current.temp_c,
      condition: raw.current.condition.text,
      icon: iconUrl(raw.current.condition.icon),
      feelsLike: raw.current.feelslike_c,
      humidity: raw.current.humidity,
      windKph: raw.current.wind_kph,
    },
    hours,
  }
}
