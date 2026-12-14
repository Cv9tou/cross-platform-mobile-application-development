import { CameraView, useCameraPermissions } from 'expo-camera'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  AppState,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { MANY_CITIES } from '../../src/data/many-cities'
import { findCity } from '../../src/lib/cities'

// У цьому файлі три завдання. Шукайте коментарі TODO(1), TODO(2) і TODO(3).
// Інший код уже готовий, його змінювати не потрібно.
export default function CameraScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const city = findCity(MANY_CITIES, id)
  const [permission, requestPermission, getPermission] = useCameraPermissions()
  const [focused, setFocused] = useState(false)
  const [ready, setReady] = useState(false)
  const [taking, setTaking] = useState(false)
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cameraRef = useRef<CameraView>(null)

  // Готовий код керує камерою при переході між екранами.
  useFocusEffect(
    useCallback(() => {
      setFocused(true)
      void getPermission().catch(() => setError('Не вдалося перевірити дозвіл'))
      return () => {
        setFocused(false)
        setReady(false)
      }
    }, [getPermission]),
  )

  // Готовий код оновлює дозвіл після повернення з налаштувань телефона.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void getPermission().catch(() => setError('Не вдалося перевірити дозвіл'))
      }
    })
    return () => subscription.remove()
  }, [getPermission])

  async function askForCamera() {
    setError(null)
    try {
    await requestPermission()
    } catch {
      setError('Не вдалося запросити дозвіл на камеру')
    }
  }

  async function takePhoto() {
    // Готовий код перевіряє камеру і не дозволяє знімати кілька разів поспіль.
    if (!ready || taking || !cameraRef.current) return
    setError(null)
    setTaking(true)
    try {
       const photo = await cameraRef.current.takePictureAsync()
    if (photo?.uri) {
      setPhotoUri(photo.uri)
    }
    } catch {
      setError('Не вдалося зробити фото')
    } finally {
      setTaking(false)
    }
  }

  if (!city) {
    return <View style={styles.center}><Text style={styles.title}>Місто не знайдено</Text></View>
  }

  if (!permission) {
    return <View style={styles.center}><ActivityIndicator /><Text>Перевіряємо дозвіл…</Text></View>
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Фото погоди: {city.name}</Text>
        <Text style={styles.message}>
          Доступ до камери потрібен лише для фотографії. Прогноз доступний і без нього.
        </Text>
        {permission.canAskAgain ? (
          <Pressable accessibilityRole="button" style={styles.button} onPress={askForCamera}>
            <Text style={styles.buttonText}>Дозволити камеру</Text>
          </Pressable>
        ) : (
          <>
            <Text style={styles.message}>Дозвіл вимкнено. Його можна змінити в налаштуваннях.</Text>
            <Pressable
              accessibilityRole="button"
              style={styles.button}
              onPress={() => void Linking.openSettings().catch(() => setError('Не вдалося відкрити налаштування'))}
            >
              <Text style={styles.buttonText}>Відкрити налаштування</Text>
            </Pressable>
          </>
        )}
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </View>
    )
  }

  // Готовий перегляд фото. Він з'явиться, коли ви запишете URI в photoUri.
  if (photoUri) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Фото погоди: {city.name}</Text>
        <Image style={styles.preview} source={{ uri: photoUri }} resizeMode="contain" />
        <Pressable accessibilityRole="button" style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Повернутися до міста</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Камера: {city.name}</Text>
      {/* TODO(2): замініть цю заглушку на CameraView.
          Використайте підказку та приклад пропсів у README.
          Показуйте компонент тільки тоді, коли focused дорівнює true. */}
            {focused && (
            <CameraView
            ref={cameraRef}
            style={styles.preview}
             facing="back"
            onCameraReady={() => setReady(true)}
         />
      )}
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready || taking }}
        disabled={!ready || taking}
        style={[styles.button, (!ready || taking) && styles.disabled]}
        onPress={takePhoto}
      >
        <Text style={styles.buttonText}>{taking ? 'Знімаємо…' : 'Зробити фото'}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  center: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  message: { fontSize: 16, lineHeight: 23, color: '#374151' },
  preview: { flex: 1, width: '100%', borderRadius: 12, overflow: 'hidden' },
  placeholder: { backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center', padding: 20 },
  placeholderText: { color: '#374151', fontSize: 16, textAlign: 'center' },
  button: { backgroundColor: '#2563eb', borderRadius: 10, padding: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  error: { color: '#b91c1c', fontSize: 14 },
})
