import AsyncStorage from '@react-native-async-storage/async-storage'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { db } from '../src/db/client'
import { cities } from '../src/db/schema'
import { useLiveQuery } from '../src/db/live'

// Головний екран Weather Cities. Міста живуть у базі, тема — в AsyncStorage.
// У цьому файлі три завдання: TODO(3) — прочитати список, TODO(4) — покласти
// місто, TODO(5) — зберегти тему. Решта готова.

/** Рядок таблиці cities — ті самі колонки, що й у src/db/schema.ts. */
type CityRow = {
  id: number
  name: string
  createdAt: string
}

// ДАНО: кольори двох тем. Щоб не писати два однакові блоки стилів, спільне
// описано один раз, а різняться лише кольори.
const palette = {
  light: { bg: '#f3f4f6', card: '#ffffff', text: '#111827', muted: '#6b7280' },
  dark: { bg: '#111827', card: '#1f2937', text: '#f9fafb', muted: '#9ca3af' },
}

const stylesOf = (c: (typeof palette)['light']) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg, padding: 16, gap: 12 },
    title: { fontSize: 28, fontWeight: '700', color: c.text },
    row: { flexDirection: 'row', gap: 8 },
    input: {
      flex: 1,
      backgroundColor: c.card,
      color: c.text,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 16,
    },
    button: {
      backgroundColor: '#2563eb',
      borderRadius: 10,
      paddingHorizontal: 16,
      justifyContent: 'center',
    },
    buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
    setting: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    settingText: { flex: 1, fontSize: 16, color: c.text },
    status: { fontSize: 13, color: c.muted },
    card: { backgroundColor: c.card, borderRadius: 12, padding: 16 },
    name: { fontSize: 17, fontWeight: '600', color: c.text },
    meta: { fontSize: 13, color: c.muted, marginTop: 2 },
    empty: { color: c.muted, paddingVertical: 24, textAlign: 'center' },
  })

const stylesLight = stylesOf(palette.light)
const stylesDark = stylesOf(palette.dark)

export default function HomeScreen() {
  const [name, setName] = useState('')
  const [dark, setDark] = useState(false)

  // ДАНО: скільки рядків у таблиці cities. Це live-запит: він виконується ще
  // раз, коли база змінюється. За цим рядком видно, що таблиця створилася.
  const { data: counted, error } = useLiveQuery(
    () => db.select({ id: cities.id }).from(cities).all(),
    [],
  )

  // TODO(3) [P7 · читання]: замініть заглушку під цим коментарем на live-запит.
  //   Приклад — той самий запит для ІНШОЇ таблиці:
  //     const { data: rows } = useLiveQuery(() => db.select().from(notes).all(), [])
  //   Треба: прочитайте таблицю cities. Імпорти db, cities і useLiveQuery вже
  //   є вгорі файла.
  //   Кроки й перевірка — у README, розділ TODO(3).

  // Заглушка: порожній список. Приберіть її, коли зробите TODO(3).
  const { data: rows } = useLiveQuery(
  () => db.select().from(cities).all(),[],)

  useEffect(() => {
    loadTheme()
  }, [])

  // ДАНО: каркас читання теми. async/await — як у P6.
  async function loadTheme() {
    const saved = await AsyncStorage.getItem('theme')
  if (saved === 'dark') {
    setDark(true)
  }
  }

  function handleAdd() {
    const trimmed = name.trim()
    if (trimmed === '') return
    db.insert(cities).values({
        name: trimmed,
        createdAt: new Date().toISOString(),
    }).run()
    setName('')
  }

  // ДАНО: каркас збереження теми.
  async function toggleTheme(next: boolean) {
    setDark(next)
     await AsyncStorage.setItem('theme', next ? 'dark' : 'light')
  }

  const s = dark ? stylesDark : stylesLight
  const c = dark ? palette.dark : palette.light

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Text style={s.title}>Weather Cities</Text>
      <View style={s.row}>
        <TextInput
          style={s.input}
          placeholder="Назва міста"
          placeholderTextColor={c.muted}
          value={name}
          onChangeText={setName}
        />
        <Pressable style={s.button} onPress={handleAdd}>
          <Text style={s.buttonText}>Додати</Text>
        </Pressable>
      </View>
      <View style={s.setting}>
        <Text style={s.settingText}>Темна тема</Text>
        <Switch
          value={dark}
          onValueChange={toggleTheme}
          trackColor={{ false: '#9ca3af', true: '#2563eb' }}
        />
      </View>
      <Text style={s.status}>{statusOf(error, counted?.length)}</Text>
      <FlatList
        style={{ flex: 1 }}
        data={rows ?? []}
        keyExtractor={(city) => String(city.id)}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={s.name}>{item.name}</Text>
            <Text style={s.meta}>додано {item.createdAt.slice(0, 10)}</Text>
          </View>
        )}
        contentContainerStyle={{ gap: 8 }}
        ListEmptyComponent={
          <Text style={s.empty}>Список порожній. Додайте місто.</Text>
        }
      />
    </SafeAreaView>
  )
}

/** Рядок під кнопкою: що зараз у базі. */
function statusOf(error: Error | undefined, count: number | undefined): string {
  if (error) return 'Таблиць у базі ще немає — зробіть TODO(2)'
  if (count === undefined) return ''
  return `Міст у базі: ${count}`
}
