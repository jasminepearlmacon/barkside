import { createContext, useContext, useState, useCallback } from 'react'
import { followedDogs, nikoBase } from '../data/sample'

const STORAGE_KEY = 'barkside_app'

const AppContext = createContext(null)

function loadStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch { return null }
}

const ZOOMIE_MILESTONES = [
  { threshold: 100,  badge: 'zoom-zoom' },
  { threshold: 500,  badge: 'certified-zoomer' },
  { threshold: 1000, badge: 'zoomie-legend' },
]

const STREAK_MILESTONES = [
  { threshold: 5,  badge: 'bone-hunter' },
  { threshold: 10, badge: 'bone-legend' },
]

export function AppProvider({ children }) {
  // bark counts: { [dogIdOrPostId]: { count: number, barked: boolean } }
  const [barkState, setBarkState] = useState(() => {
    const saved = loadStorage()
    if (saved?.barkState) return saved.barkState
    const initial = {}
    const allDogs = [nikoBase, ...followedDogs]
    for (const dog of allDogs) {
      initial[dog.id] = { count: dog.barks ?? 0, barked: false }
    }
    return initial
  })

  // lost dogs: { [dogId]: { reportedAt: ISO string } }
  const [lostDogs, setLostDogs] = useState(() => loadStorage()?.lostDogs ?? {})

  // bone won state: { parkId, winnerId, wonAt } | null
  const [boneWon, setBoneWon] = useState(() => loadStorage()?.boneWon ?? null)

  // dog profile photos: { [dogId]: dataUrl }
  const [dogPhotos, setDogPhotosRaw] = useState(() => loadStorage()?.dogPhotos ?? {})

  // user-created feed posts
  const [feedPosts, setFeedPosts] = useState(() => loadStorage()?.feedPosts ?? [])

  // stories — 24h TTL
  const [stories, setStories] = useState(() => {
    const saved = loadStorage()?.stories ?? []
    const cutoff = Date.now() - 24 * 60 * 60 * 1000
    return saved.filter(s => new Date(s.createdAt).getTime() > cutoff)
  })

  // viewedStories: Set<storyId> — session only
  const [viewedStories, setViewedStories] = useState(() => new Set())

  // zoomieState: { [dogId]: number } — lifetime zoomie counts
  const [zoomieState, setZoomieState] = useState(() => loadStorage()?.zoomieState ?? {})

  // boneStreaks: { [dogId]: { current: number, best: number, lastDate: string } }
  const [boneStreaks, setBoneStreaks] = useState(() => loadStorage()?.boneStreaks ?? {})

  // holidayBadgesEarned: { [dogId]: string[] } — list of badge keys earned this lifetime
  const [holidayBadgesEarned, setHolidayBadgesEarned] = useState(() => loadStorage()?.holidayBadgesEarned ?? {})

  // moodStatuses: { [dogId]: string }
  const [moodStatuses, setMoodStatusesRaw] = useState(() => loadStorage()?.moodStatuses ?? {})

  // profileCustomizations: { [dogId]: { theme: string, accentColor: string, profileEmoji: string } }
  const [profileCustomizations, setProfileCustomizationsRaw] = useState(() => loadStorage()?.profileCustomizations ?? {})

  const persist = useCallback((patch) => {
    try {
      const current = loadStorage() ?? {}
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }))
    } catch { /* ignore quota errors for large photos */ }
  }, [])

  const toggleBark = useCallback((key, baseCount) => {
    setBarkState(prev => {
      const cur = prev[key] ?? { count: baseCount ?? 0, barked: false }
      const next = {
        ...prev,
        [key]: { count: cur.barked ? cur.count - 1 : cur.count + 1, barked: !cur.barked },
      }
      try { persist({ barkState: next }) } catch { /* ignore */ }
      return next
    })
  }, [persist])

  const initBark = useCallback((key, baseCount) => {
    setBarkState(prev => {
      if (prev[key] !== undefined) return prev
      return { ...prev, [key]: { count: baseCount ?? 0, barked: false } }
    })
  }, [])

  const reportLost = useCallback((dogId) => {
    setLostDogs(prev => {
      const next = { ...prev, [dogId]: { reportedAt: new Date().toISOString() } }
      persist({ lostDogs: next })
      return next
    })
  }, [persist])

  const markFound = useCallback((dogId) => {
    setLostDogs(prev => {
      const next = { ...prev }
      delete next[dogId]
      persist({ lostDogs: next })
      return next
    })
  }, [persist])

  const claimBone = useCallback((parkId, winnerId) => {
    setBoneWon(prev => {
      if (prev) return prev
      const next = { parkId, winnerId, wonAt: new Date().toISOString() }
      persist({ boneWon: next })
      return next
    })
  }, [persist])

  const setDogPhoto = useCallback((dogId, dataUrl) => {
    setDogPhotosRaw(prev => {
      const next = { ...prev, [dogId]: dataUrl }
      try { persist({ dogPhotos: next }) } catch { /* quota */ }
      return next
    })
  }, [persist])

  const addFeedPost = useCallback((post) => {
    setFeedPosts(prev => {
      const next = [post, ...prev]
      try { persist({ feedPosts: next }) } catch { /* quota */ }
      return next
    })
  }, [persist])

  const addStory = useCallback((story) => {
    setStories(prev => {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000
      const next = [story, ...prev.filter(s => new Date(s.createdAt).getTime() > cutoff)]
      try { persist({ stories: next }) } catch { /* quota */ }
      return next
    })
  }, [persist])

  const markStoryViewed = useCallback((storyId) => {
    setViewedStories(prev => {
      const next = new Set(prev)
      next.add(storyId)
      return next
    })
  }, [])

  // Add a zoomie for a dog, returns any newly unlocked badge key or null
  const addZoomie = useCallback((dogId) => {
    let newBadge = null
    setZoomieState(prev => {
      const current = (prev[dogId] ?? 0) + 1
      const next = { ...prev, [dogId]: current }
      persist({ zoomieState: next })
      // Check milestones — find the highest threshold just crossed
      for (const { threshold, badge } of ZOOMIE_MILESTONES) {
        if (current === threshold) {
          newBadge = badge
          break
        }
      }
      return next
    })
    return newBadge
  }, [persist])

  // Update bone streak for a dog (call on successful bone claim)
  const updateBoneStreak = useCallback((dogId) => {
    let newBadge = null
    setBoneStreaks(prev => {
      const today = new Date().toISOString().slice(0, 10)
      const existing = prev[dogId] ?? { current: 0, best: 0, lastDate: null }
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
      const current = existing.lastDate === yesterday ? existing.current + 1 : 1
      const best = Math.max(current, existing.best)
      const next = { ...prev, [dogId]: { current, best, lastDate: today } }
      persist({ boneStreaks: next })
      for (const { threshold, badge } of STREAK_MILESTONES) {
        if (current === threshold) {
          newBadge = badge
          break
        }
      }
      return next
    })
    return newBadge
  }, [persist])

  // Earn a holiday badge for a dog (idempotent per badge key)
  const earnHolidayBadge = useCallback((dogId, badge) => {
    setHolidayBadgesEarned(prev => {
      const existing = prev[dogId] ?? []
      if (existing.includes(badge)) return prev
      const next = { ...prev, [dogId]: [...existing, badge] }
      persist({ holidayBadgesEarned: next })
      return next
    })
  }, [persist])

  const setMoodStatus = useCallback((dogId, status) => {
    setMoodStatusesRaw(prev => {
      const next = { ...prev, [dogId]: status }
      persist({ moodStatuses: next })
      return next
    })
  }, [persist])

  const setProfileCustomization = useCallback((dogId, patch) => {
    setProfileCustomizationsRaw(prev => {
      const next = { ...prev, [dogId]: { ...(prev[dogId] ?? {}), ...patch } }
      persist({ profileCustomizations: next })
      return next
    })
  }, [persist])

  return (
    <AppContext.Provider value={{
      barkState,
      toggleBark,
      initBark,
      lostDogs,
      reportLost,
      markFound,
      boneWon,
      claimBone,
      dogPhotos,
      setDogPhoto,
      feedPosts,
      addFeedPost,
      stories,
      addStory,
      viewedStories,
      markStoryViewed,
      zoomieState,
      addZoomie,
      boneStreaks,
      updateBoneStreak,
      holidayBadgesEarned,
      earnHolidayBadge,
      moodStatuses,
      setMoodStatus,
      profileCustomizations,
      setProfileCustomization,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
