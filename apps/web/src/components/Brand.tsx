import { Link } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'

export function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="/favicon.svg" alt="" width="31" />
      Cyber<span>Safe</span>
    </Link>
  )
}

export function Preferences() {
  const {
    language,
    theme,
    toggleLanguage,
    toggleTheme,
    paused,
    toggleMotion,
    t,
  } = usePreferences()
  const motionLabel = paused
    ? t('Reprendre les animations décoratives', 'Resume decorative animations')
    : t('Suspendre les animations décoratives', 'Pause decorative animations')
  const label =
    theme === 'dark'
      ? t('Thème clair', 'Light theme')
      : t('Thème sombre', 'Dark theme')
  return (
    <div className="tools">
      <button
        className="motion"
        onClick={toggleMotion}
        title={motionLabel}
        aria-label={motionLabel}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d={paused ? 'M5 2 18 10 5 18Z' : 'M4 3h4v14H4zM12 3h4v14h-4z'}
          />
        </svg>
      </button>
      <button
        onClick={toggleLanguage}
        aria-label={t('Passer en anglais', 'Switch to French')}
      >
        {language === 'fr' ? 'EN' : 'FR'}
      </button>
      <button onClick={toggleTheme} title={label} aria-label={label}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          {theme === 'dark' ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
            </>
          ) : (
            <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z" />
          )}
        </svg>
      </button>
    </div>
  )
}
