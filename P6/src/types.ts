// Власна модель даних застосунку. City із P1 до P3 не змінюється. P4 додає
// модель погоди: сиру відповідь WeatherAPI (її форму наведено нижче) і наш Forecast,
// яким живе екран. Сирі поля до компонентів не доходять: між ними стоїть
// мапер, і це головна ідея пари.

export type City = {
  /** Стабільна ідентичність: ним користуються ключ списку, id у базі і параметр маршруту. */
  id: string
  name: string
  country: string
  /** Поточна температура, °C: одна канонічна одиниця; форматування робить екран. */
  temperature: number
  /** Погода словами: тими самими, якими їх пише API. */
  condition: string
}

/** Сира відповідь forecast.json. Тут тільки поля, які читає застосунок:
 *  у справжній відповіді їх під сотню, і це окрема тема. */
export type WeatherResponse = {
  location: {
    name: string
    country: string
    localtime: string
    /** Координати, які API підібрав під наш q: окремого геокодингу не треба. */
    lat: number
    lon: number
  }
  current: {
    temp_c: number
    feelslike_c: number
    humidity: number
    wind_kph: number
    condition: { text: string; icon: string; code: number }
  }
  forecast: {
    /** Три дні, у кожному 24 години. Вкладено, а не паралельними масивами. */
    forecastday: {
      date: string
      day: {
        maxtemp_c: number
        mintemp_c: number
        daily_chance_of_rain: number
        condition: { text: string; icon: string }
      }
      hour: {
        time: string
        temp_c: number
        condition: { text: string; icon: string }
      }[]
    }[]
  }
}

/** Один збіг пошуку search.json. Масив порожній, якщо не знайшли нікого. */
export type SearchHit = {
  id: number
  name: string
  region: string
  country: string
  lat: number
  lon: number
}

/** Місто з координатами: те, що потрібно API, але чого не було в City. */
export type CityCoord = City & { latitude: number; longitude: number }

/** Одна година прогнозу нашою мовою. icon уже з протоколом: це робота мапера. */
export type Hour = { time: string; temperature: number; condition: string; icon: string }

/** Прогноз, яким живе стрічка: теперішнє + усі 72 години трьох днів одним списком. */
export type Forecast = {
  id: string
  /** Місто, яким його назвав API: під наш q він міг знайти сусіда. */
  name: string
  country: string
  current: {
    temperature: number
    condition: string
    icon: string
    feelsLike: number
    humidity: number
    windKph: number
  }
  hours: Hour[]
}
