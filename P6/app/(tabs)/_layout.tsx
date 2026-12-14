import { Ionicons } from '@expo/vector-icons'
import { Tabs } from 'expo-router'

// Навігація зі старших практичних: стрічка та пошук міст.
const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'list',
  explore: 'search',
}

export default function Layout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name] ?? 'ellipse'} size={size} color={typeof color === 'number' ? undefined : color ?? undefined} />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Cities' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
    </Tabs>
  )
}
