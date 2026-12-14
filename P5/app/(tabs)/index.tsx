import { useQuery } from '@tanstack/react-query'
import {
  ActivityIndicator,
  Image,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { router } from 'expo-router'
import { CITY_COORDS } from '../../src/data/coords'
import { fetchForecast } from '../../src/lib/api'
import { cityPath, findCity } from '../../src/lib/cities'
import { keyOf } from '../../src/lib/row'
import type { Forecast } from '../../src/types'

// Стрічка міст, зелена з P4: useQuery із ключем ['forecasts'] і staleTime
// 5 хвилин, чотири стани, pull-to-refresh. Цей файл сьогодні не змінюється —
// робота пари живе на сусідньому табі, Explore.

export default function CitiesScreen() {
  const { data = [], isPending, error, refetch, isRefetching } = useQuery({
    queryKey: ['forecasts'],
    queryFn: fetchForecast,
    staleTime: 5 * 60_000,
  })

  if (isPending) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.big}>Не вийшло</Text>
        <Text style={styles.meta}>Офлайн, 400 чи 429 — екран один</Text>
        <Pressable style={styles.button} onPress={() => refetch()}>
          <Text style={styles.buttonText}>Спробувати ще</Text>
        </Pressable>
      </View>
    )
  }

  if (data.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.big}>Немає міст</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={data}
      renderItem={({ item }) => <CityCard forecast={item} />}
      keyExtractor={keyOf}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch() }} />
      }
    />
  )
}

function CityCard({ forecast }: { forecast: Forecast }) {
  // Заголовок — наша назва міста зі списку: за координатами API віддає
  // найближчий район, а не місто. Те, кого він знайшов, показано окремим
  // рядком: так видно, з ким ми насправді говоримо.
  const known = findCity(CITY_COORDS, forecast.id)
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(cityPath(forecast.id))}
    >
      <View style={styles.left}>
        <Text style={styles.name}>{known?.name ?? forecast.name}</Text>
        <Text style={styles.meta}>{known?.country ?? forecast.country}</Text>
        <Text style={styles.found}>WeatherAPI знайшов: {forecast.name}</Text>
      </View>
      <View style={styles.right}>
        {/* Іконку віддає API картинкою, а не кодом; протокол до її адреси
            доклеїв мапер — без цього тут було б порожнє місце. */}
        <Image style={styles.icon} source={{ uri: forecast.current.icon }} />
        <Text style={styles.temp}>{forecast.current.temperature}°C</Text>
        <Text style={styles.meta}>{forecast.current.condition}</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  big: { fontSize: 20, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  name: { fontSize: 17, fontWeight: '600' },
  temp: { fontSize: 17, fontWeight: '700' },
  meta: { fontSize: 14, color: '#6b7280', marginTop: 2 },
  right: { alignItems: 'flex-end' },
  left: { flexShrink: 1, paddingRight: 12 },
  found: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  icon: { width: 44, height: 44 },
  button: {
    marginTop: 8,
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
})
