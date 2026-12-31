import { useEffect, useState, type ReactNode } from 'react'
import {
  PreferencesContext,
  type Language,
  type Theme,
} from './PreferencesContext'

function readPreference(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    readPreference('language') === 'en' ? 'en' : 'fr',
  )
  const [theme, setTheme] = useState<Theme>(() =>
    readPreference('theme') === 'light' ? 'light' : 'dark',
  )
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--motion-state',
      paused ? 'paused' : 'running',
    )
  }, [paused])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('language', language)
      localStorage.setItem('theme', theme)
    } catch {
      // Preferences remain usable when browser storage is blocked.
    }
  }, [language, theme])
  return (
    <PreferencesContext.Provider
      value={{
        language,
        paused,
        toggleMotion: () => setPaused((current) => !current),
        theme,
        toggleLanguage: () => setLanguage(language === 'fr' ? 'en' : 'fr'),
        toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
        t: (fr, en) => (language === 'fr' ? fr : en),
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}
