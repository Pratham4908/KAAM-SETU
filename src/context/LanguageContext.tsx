import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { UI_TRANSLATIONS, type UiTranslations } from '../i18n/translations'
import type { AppLocale } from '../types'

interface LanguageContextValue {
  locale: AppLocale
  setLocale: (next: AppLocale) => void
  t: UiTranslations
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>('en')

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: UI_TRANSLATIONS[locale],
    }),
    [locale, setLocale]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      locale: 'en',
      setLocale: () => {},
      t: UI_TRANSLATIONS.en,
    }
  }
  return ctx
}
