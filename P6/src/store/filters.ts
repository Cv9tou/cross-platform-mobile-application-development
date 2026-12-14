import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { INITIAL_FILTERS, type CityFilter, type Filters } from '../lib/filters'

// Зелений із P5: стор фільтрів із persist. Фільтри живуть поза деревом
// компонентів і переживають рестарт; компоненти читають свої зрізи через
// селектори, приклад можна побачити на екрані Explore.

type FiltersState = {
  filters: Filters
  setQuery: (query: string) => void
  setFilter: (filter: CityFilter) => void
}

export const useFiltersStore = create<FiltersState>()(
  persist(
    (set) => ({
      filters: INITIAL_FILTERS,
      setQuery: (query) => set((s) => ({ filters: { ...s.filters, query } })),
      setFilter: (filter) => set((s) => ({ filters: { ...s.filters, filter } })),
    }),
    { name: 'weather-filters', storage: createJSONStorage(() => AsyncStorage) },
  ),
)
