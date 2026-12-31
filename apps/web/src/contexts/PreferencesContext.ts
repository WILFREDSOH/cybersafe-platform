import { createContext, useContext } from 'react'
export type Language = 'fr' | 'en'
export type Theme = 'light' | 'dark'
interface Preferences {
  language: Language
  theme: Theme
  toggleLanguage: () => void
  paused: boolean
  toggleMotion: () => void
  toggleTheme: () => void
  t: (fr: string, en: string) => string
}
export const PreferencesContext = createContext<Preferences | null>(null)

export function usePreferences() {
  const preferences = useContext(PreferencesContext)
  if (!preferences) throw new Error('Missing PreferencesProvider')
  return preferences
}
