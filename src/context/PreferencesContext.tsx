import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ThemeMode } from '../data/types'
import { PreferencesContext } from './preferences'

const THEME_KEY = 'intks-portfolio-theme'

const readStoredTheme = (): ThemeMode => {
  const stored =
    window.localStorage.getItem(THEME_KEY) || window.localStorage.getItem('alex-portfolio-theme')
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme)

  useEffect(() => {
    document.documentElement.lang = 'en'
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
    }),
    [theme, toggleTheme],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
