import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

const queryClient = new QueryClient()

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ title: 'Weather Cities' }} />
          <Stack.Screen name="city/[id]" options={{ title: 'Місто' }} />
          <Stack.Screen name="camera/[id]" options={{ title: 'Фото погоди' }} />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}
