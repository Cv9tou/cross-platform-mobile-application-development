import { useQuery } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { MANY_CITIES } from '../../src/data/many-cities'
import { fetchForecast } from '../../src/lib/api'
import { findCity } from '../../src/lib/cities'

// Дані та прогноз: спадок попередніх робіт. Перехід до камери вже готовий:
// завдання P6 живуть в app/camera/[id].tsx.
export default function CityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const city = findCity(MANY_CITIES, id)
  const { data: forecasts = [] } = useQuery({
    queryKey: ['forecasts'],
    queryFn: fetchForecast,
    staleTime: 5 * 60_000,
  })
  const forecast = forecasts.find((f) => f.id === id)

  if (!city) {
    return (
      <View style={styles.screen}>
        <Text style={styles.name}>Місто не знайдено</Text>
        <Text style={styles.meta}>Перевірте адресу та поверніться до списку.</Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.name}>{city.name}</Text>
      <Text style={styles.meta}>{city.country}</Text>
      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={() => router.push({ pathname: '/camera/[id]', params: { id: city.id } })}
      >
        <Text style={styles.buttonText}>Сфотографувати погоду</Text>
      </Pressable>
      {forecast ? (
        <>
          <View style={styles.now}>
            <Image source={{ uri: forecast.current.icon }} style={styles.icon} />
            <Text style={styles.nowTemp}>{forecast.current.temperature}°C</Text>
            <Text style={styles.meta}>{forecast.current.condition}</Text>
          </View>
          <Text style={styles.meta}>
            Відчувається як {forecast.current.feelsLike}° · вологість{' '}
            {forecast.current.humidity}% · вітер {forecast.current.windKph} км/год
          </Text>
          <FlatList
            data={forecast.hours.slice(0, 24)}
            keyExtractor={(hour) => hour.time}
            contentContainerStyle={styles.hours}
            renderItem={({ item }) => (
              <View style={styles.hourRow}>
                <Text style={styles.hourTime}>{item.time.slice(11, 16)}</Text>
                <Text style={styles.hourTemp}>{item.temperature}°</Text>
                <Text style={styles.hourCond}>{item.condition}</Text>
              </View>
            )}
          />
        </>
      ) : (
        <Text style={styles.meta}>Прогноз для цього міста зараз недоступний.</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 8 },
  name: { fontSize: 28, fontWeight: '700' },
  meta: { fontSize: 15, color: '#6b7280' },
  button: { backgroundColor: '#2563eb', borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  now: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: 48, height: 48 },
  nowTemp: { fontSize: 32, fontWeight: '700' },
  hours: { paddingTop: 8, paddingBottom: 24, gap: 8 },
  hourRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, padding: 14 },
  hourTime: { flex: 1, fontSize: 14, fontWeight: '600' },
  hourTemp: { flex: 1, fontSize: 14, fontWeight: '700' },
  hourCond: { flex: 2, fontSize: 13, color: '#6b7280', textAlign: 'right' },
})
