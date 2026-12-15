import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Схема бази: таблиця, описана кодом замість SQL. Цей файл читають одразу двоє:
// застосунок (звідси випливає тип рядка) і drizzle-kit (звідси генеруються
// міграції — TODO(2)).
//
// Головне про SQLite: у ньому немає boolean і немає date. Бульове поле — це
// integer 0/1, дата — text з ISO-рядком усередині. Дата у цій таблиці — ваша.

export const cities = sqliteTable('cities', {
  // ДАНО: ключ рядка. integer + autoIncrement: база сама дає наступний номер,
  // тому при записі id не потрібно.
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
})
