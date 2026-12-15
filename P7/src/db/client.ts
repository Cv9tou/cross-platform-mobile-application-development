import { drizzle } from 'drizzle-orm/expo-sqlite'
import { openDatabaseSync } from 'expo-sqlite'

import * as schema from './schema'

// ДАНО — не змінюйте. Єдине з'єднання з базою на весь застосунок: файл weather.db
// лежить у песочниці застосунку на телефоні, тому переживає і рестарт, і відсутність
// мережі. openDatabaseSync відкриває базу одразу, синхронно — і більше її ніхто
// не відкриває: усі запити в застосунку йдуть через цей об'єкт db.
//
// enableChangeListener: true — не прикраса. Без нього список не оновлювався б
// після «Додати»: запис лягає в базу, а екран його не чує. Тому прапорець уже
// стоїть, а чому він тут — сказано на лекції.
export const sqlite = openDatabaseSync('weather.db', { enableChangeListener: true })

export const db = drizzle(sqlite, { schema })
