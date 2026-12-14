import type { City } from '../types'

// Спадок P2 і P3, зелений і далі зелений. У P4 keyOf приймає будь-що з id:
// стрічка тепер показує прогнози, а не City, і ключ їй потрібен той самий.

/** Ключ рядка списку: id. Індекси ламають ключі при зміні даних. */
export function keyOf(item: { id: string }): string {
  return item.id
}

/** Текст картки одним рядком: формат зафіксований ще в P2, не міняйте його. */
export function rowOf(city: City): string {
  return `${city.name} · ${city.country} · ${city.temperature}°`
}
