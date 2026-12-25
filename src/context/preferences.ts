import { createContext, useContext } from 'react'
import type { ThemeMode } from '../data/types'

export type PreferencesContextValue = {
  theme: ThemeMode
  toggleTheme: () => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export const usePreferences = () => {
  const context = useContext(PreferencesContext)
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider')
  }
  return context
}
