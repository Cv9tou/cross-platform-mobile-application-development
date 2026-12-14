import type { WeatherResponse } from '../types'
import rawWeatherJson from './raw-weather.json'

// ДАНО, готове — не змінюйте.
//
// raw-weather.json — справжня відповідь WeatherAPI для Дніпра, збережена
// одним curl-ом: три дні по 24 години і кілька сотень полів, з яких
// застосунку потрібен десяток. За її формою пишуться URL і мапер.

export const RAW_WEATHER = rawWeatherJson as unknown as WeatherResponse
