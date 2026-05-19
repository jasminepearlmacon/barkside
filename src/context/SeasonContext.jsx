import { createContext, useContext, useState, useCallback } from 'react'
import { getActiveTheme, themeConfig } from '../utils/season'

const STORAGE_KEY = 'barkside_season'
const SeasonContext = createContext(null)

export function SeasonProvider({ children }) {
  const [themeOverride, setThemeOverrideRaw] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY))?.themeOverride ?? null } catch { return null }
  })

  const persist = useCallback((patch) => {
    try {
      const cur = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cur, ...patch }))
    } catch { /* ignore */ }
  }, [])

  const setThemeOverride = useCallback((theme) => {
    setThemeOverrideRaw(theme)
    persist({ themeOverride: theme })
  }, [persist])

  const clearThemeOverride = useCallback(() => {
    setThemeOverrideRaw(null)
    persist({ themeOverride: null })
  }, [persist])

  const activeThemeKey = themeOverride ?? getActiveTheme()
  const theme = themeConfig[activeThemeKey] ?? themeConfig.default

  return (
    <SeasonContext.Provider value={{ activeThemeKey, theme, themeOverride, setThemeOverride, clearThemeOverride }}>
      {children}
    </SeasonContext.Provider>
  )
}

export function useSeason() {
  return useContext(SeasonContext)
}
