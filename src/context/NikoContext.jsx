import { createContext, useContext, useState, useCallback } from 'react'
import { nikoBase, parks } from '../data/sample'
import { isGoldenBoneDay, isDoubleBoneTuesday } from '../utils/season'

const STORAGE_KEY = 'barkside_niko_admin'

function timeAgoSince(checkInHour) {
  const now = new Date()
  const totalMinutes = (now.getHours() - checkInHour) * 60 + now.getMinutes()
  if (totalMinutes < 1) return 'Just arrived'
  if (totalMinutes < 60) return `${totalMinutes} min ago`
  const hrs = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  return mins > 0 ? `${hrs}h ${mins}m ago` : `${hrs} hr${hrs > 1 ? 's' : ''} ago`
}

export function getScheduleStatus() {
  const hour = new Date().getHours()

  if (hour >= 17 && hour < 21) {
    return {
      status: 'checked-in',
      park: 'Barnum Dog Park',
      parkId: 'barnum',
      vibe: 'Full zoomies',
      conditions: ['Dry & sunny', 'Off-leash', 'Nice & quiet'],
      checkinTime: timeAgoSince(17),
      homeResting: false,
    }
  }

  if (hour >= 9 && hour < 17) {
    const morning = hour < 13
    return {
      status: 'checked-in',
      park: 'Cherry Creek State Park',
      parkId: 'cherry',
      vibe: morning ? 'Full zoomies' : 'Chill mode',
      conditions: ['Dry & sunny', 'Off-leash', morning ? 'Busy today' : 'Nice & quiet'],
      checkinTime: timeAgoSince(9),
      homeResting: false,
    }
  }

  return {
    status: 'not-out',
    park: null,
    parkId: null,
    vibe: null,
    conditions: [],
    checkinTime: null,
    homeResting: true,
  }
}

function getDayOfYear() {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  return Math.floor((now - start) / 86400000)
}

export function getAutoBoneParkId() {
  return parks[getDayOfYear() % parks.length].id
}

export function getAutoSecondBoneParkId() {
  const offset = Math.floor(parks.length / 2)
  return parks[(getDayOfYear() + offset) % parks.length].id
}

const NikoContext = createContext(null)

export function NikoProvider({ children }) {
  const [mode, setModeRaw] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY))?.mode ?? 'auto' } catch { return 'auto' }
  })
  const [manualStatus, setManualStatusRaw] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY))?.manualStatus ?? {
        status: 'checked-in',
        park: 'Fuller Dog Park',
        parkId: 'fuller',
        vibe: 'Full zoomies',
        conditions: [],
        homeResting: false,
      }
    } catch {
      return {
        status: 'checked-in',
        park: 'Fuller Dog Park',
        parkId: 'fuller',
        vibe: 'Full zoomies',
        conditions: [],
        homeResting: false,
      }
    }
  })
  const [manualBoneParkId, setManualBoneParkIdRaw] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY))?.manualBoneParkId ?? null } catch { return null }
  })

  const persist = useCallback((patch) => {
    try {
      const cur = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cur, ...patch }))
    } catch { /* ignore */ }
  }, [])

  const setMode = useCallback((m) => {
    setModeRaw(m)
    persist({ mode: m })
  }, [persist])

  const setManualStatus = useCallback((ms) => {
    setManualStatusRaw(ms)
    persist({ manualStatus: ms })
  }, [persist])

  const setBonePark = useCallback((parkId) => {
    setManualBoneParkIdRaw(parkId)
    persist({ manualBoneParkId: parkId })
  }, [persist])

  const clearBoneOverride = useCallback(() => {
    setManualBoneParkIdRaw(null)
    persist({ manualBoneParkId: null })
  }, [persist])

  const liveStatus = mode === 'manual' ? manualStatus : getScheduleStatus()
  const nikoLive = { ...nikoBase, ...liveStatus }
  const boneParkId = manualBoneParkId ?? getAutoBoneParkId()
  const isGoldenBone = isGoldenBoneDay()
  const isDoubleBone = isDoubleBoneTuesday()
  const secondBoneParkId = isDoubleBone ? getAutoSecondBoneParkId() : null

  return (
    <NikoContext.Provider value={{
      nikoLive,
      mode,
      setMode,
      manualStatus,
      setManualStatus,
      scheduleStatus: getScheduleStatus(),
      boneParkId,
      manualBoneParkId,
      setBonePark,
      clearBoneOverride,
      isGoldenBone,
      isDoubleBone,
      secondBoneParkId,
    }}>
      {children}
    </NikoContext.Provider>
  )
}

export function useNiko() {
  return useContext(NikoContext)
}
