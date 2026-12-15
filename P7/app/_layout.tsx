import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { Stack } from 'expo-router'
import { Text } from 'react-native'
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'

import { db } from '../src/db/client'
import migrations from '../drizzle/migrations'

// ДАНО: корінь застосунку. Нове в P7 — у Screens: база має бути готова ДО
// першого екрана.

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Screens />
    </GestureHandlerRootView>
  )
}

function Screens() {
  const { success, error } = useMigrations(db, migrations)

  if (error) {
    return <Text style={{ padding: 24 }}>Помилка бази: {error.message}</Text>
  }

  if (!success) {
    return <Text style={{ padding: 24 }}>Готуємо базу…</Text>
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  )
}
