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

  // user-created feed posts: [{ id, type, dogId, photoUrl, caption, parkId, parkName, vibe, conditions, createdAt }]
  const [feedPosts, setFeedPosts] = useState(() => loadStorage()?.feedPosts ?? [])

  // stories: [{ id, dogId, photoUrl, caption, parkName, type, createdAt }] — 24h TTL
  const [stories, setStories] = useState(() => {
    const saved = loadStorage()?.stories ?? []
    const cutoff = Date.now() - 24 * 60 * 60 * 1000
    return saved.filter(s => new Date(s.createdAt).getTime() > cutoff)
  })

  // viewedStories: Set<storyId> — session only, not persisted
  const [viewedStories, setViewedStories] = useState(() => new Set())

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
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
