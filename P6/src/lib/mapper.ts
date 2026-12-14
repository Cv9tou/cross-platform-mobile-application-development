import type { Forecast, WeatherResponse } from '../types'

// Зелений із P4: сира відповідь → наша модель. Сирі поля не проходять далі
// цього файлу, і мапер робить рівно дві речі: обидві потрібні по-справжньому
//.
//
// Перша: розгортає вкладене в плоске. forecastday: це три дні, у кожному
// hour на 24 записи; екранам потрібен один список із 72 годин, а не список
// днів зі списками годин усередині.
//
// Друга: лагодить іконку. condition.icon приїжджає без протоколу:
// «//cdn.weatherapi.com/weather/64x64/day/116.png». Такий рядок правильний
// для браузера, але <Image source={{ uri }}> на телефоні не знає, звідки
// його тягнути, і мовчки показує порожнє місце.

/** Іконка з відповіді → адреса, яку розуміє <Image>: доклеюємо протокол. */
export function iconUrl(icon: string): string {
  return icon.startsWith('//') ? `https:${icon}` : icon
}

export function mapForecast(raw: WeatherResponse, id: string): Forecast {
  return {
    id,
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
    hours: raw.forecast.forecastday.flatMap((day) =>
      day.hour.map((hour) => ({
        time: hour.time,
        temperature: hour.temp_c,
        condition: hour.condition.text,
        icon: iconUrl(hour.condition.icon),
      })),
    ),
  }
}
