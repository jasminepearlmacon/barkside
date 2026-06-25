import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { followedDogs, nikoBase, myDog } from '../data/sample'
import { getFriendshipTier, friendKey } from '../utils/season'

const STORAGE_KEY = 'barkside_app'

// Pre-seeded demo playdates — always in the future relative to today
function makeDemoPlaydates() {
  const pad = n => String(n).padStart(2, '0')
  const futureDate = (daysAhead) => {
    const d = new Date(); d.setDate(d.getDate() + daysAhead)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  return [
    {
      id: 'pd-demo-1',
      fromDogId: 'me',
      toDogId: 'koda',
      parkId: 'fuller',
      date: futureDate(5),
      time: '10:00',
      note: 'Morning zoomies! ☀️ Bring the tennis ball',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'pd-demo-2',
      fromDogId: 'luna',
      toDogId: 'me',
      parkId: 'barnum',
      date: futureDate(3),
      time: '16:00',
      note: "Luna's been dying to meet you! 🐾",
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ]
}
const DEMO_PLAYDATES = makeDemoPlaydates()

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

// Pre-seeded demo guestbook entries
const DEMO_GUESTBOOKS = {
  'me': [
    {
      id: 'gb-me-1',
      authorDogId: 'koda',
      message: "You're my favorite park buddy!! See you at Fuller tomorrow 🐾",
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      pinned: true,
    },
    {
      id: 'gb-me-2',
      authorDogId: 'bear',
      message: "Solid park energy. Respect. 🤝",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      pinned: false,
    },
  ],
  'koda': [
    {
      id: 'gb-koda-1',
      authorDogId: 'luna',
      message: "The original Fuller Dog Park king 👑 come to Barnum sometime!",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      pinned: false,
    },
  ],
}

// Pre-seeded demo friendship data
const DEMO_CO_CHECKINS = {
  'koda-me':  { count: 12, firstDate: '2026-01-15', parks: { fuller: 8, barnum: 4 } },
  'bear-me':  { count: 7,  firstDate: '2026-02-01', parks: { fuller: 7 } },
  'bear-koda':{ count: 25, firstDate: '2025-12-01', parks: { fuller: 20, barnum: 5 } },
  'koda-luna':{ count: 5,  firstDate: '2026-03-10', parks: { barnum: 5 } },
}

export function AppProvider({ children }) {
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

  const [lostDogs, setLostDogs] = useState(() => loadStorage()?.lostDogs ?? {})
  const [boneWon, setBoneWon] = useState(() => loadStorage()?.boneWon ?? null)
  const [dogPhotos, setDogPhotosRaw] = useState(() => loadStorage()?.dogPhotos ?? {})
  const [feedPosts, setFeedPosts] = useState(() => loadStorage()?.feedPosts ?? [])

  const [stories, setStories] = useState(() => {
    const saved = loadStorage()?.stories ?? []
    const cutoff = Date.now() - 24 * 60 * 60 * 1000
    return saved.filter(s => new Date(s.createdAt).getTime() > cutoff)
  })

  const [viewedStories, setViewedStories] = useState(() => new Set())
  const [zoomieState, setZoomieState] = useState(() => loadStorage()?.zoomieState ?? {})
  const [boneStreaks, setBoneStreaks] = useState(() => loadStorage()?.boneStreaks ?? {})
  const [holidayBadgesEarned, setHolidayBadgesEarned] = useState(() => loadStorage()?.holidayBadgesEarned ?? {})
  const [moodStatuses, setMoodStatusesRaw] = useState(() => loadStorage()?.moodStatuses ?? {})
  const [profileCustomizations, setProfileCustomizationsRaw] = useState(() => loadStorage()?.profileCustomizations ?? {})

  // Guestbooks: { [dogId]: [{ id, authorDogId, message, createdAt, pinned }] }
  const [guestbooks, setGuestbooks] = useState(() => loadStorage()?.guestbooks ?? DEMO_GUESTBOOKS)

  // Profile visit counts: { [dogId]: number } — increments once per unique visitor per day
  const [profileVisitCounts, setProfileVisitCounts] = useState(() => loadStorage()?.profileVisitCounts ?? {})
  // Tracks which profiles this device has viewed today: { [dogId]: 'YYYY-MM-DD' }
  const [myProfileViewDates, setMyProfileViewDates] = useState(() => loadStorage()?.myProfileViewDates ?? {})

  // coCheckins: { [friendKey]: { count, firstDate, parks: { [parkId]: count } } }
  const [coCheckins, setCoCheckins] = useState(() => loadStorage()?.coCheckins ?? DEMO_CO_CHECKINS)

  // firstPupOfYear: { [year]: dogId } — only one per year ever
  const [firstPupOfYear, setFirstPupOfYear] = useState(() => loadStorage()?.firstPupOfYear ?? {})

  // Onboarding — also accepts a session-only sign-in (sessionStorage, no localStorage write)
  const [onboardingComplete, setOnboardingComplete] = useState(() => {
    try {
      return loadStorage()?.onboardingComplete
        || sessionStorage.getItem('barkside_session') === '1'
        || false
    } catch { return false }
  })
  const [myDogProfile, setMyDogProfileRaw] = useState(() => {
    try { return loadStorage()?.myDogProfile ?? null } catch { return null }
  })
  const [userAccount, setUserAccountRaw] = useState(() => {
    try { return loadStorage()?.userAccount ?? null } catch { return null }
  })

  const persist = useCallback((patch) => {
    try {
      const current = loadStorage() ?? {}
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }))
    } catch { /* ignore quota errors */ }
  }, [])

  // notifReadIds: Set of notification IDs the user has read
  const [notifReadIds, setNotifReadIds] = useState(() => new Set(loadStorage()?.notifReadIds ?? []))

  // Playdates
  const [playdates, setPlaydatesRaw] = useState(() => {
    try { return loadStorage()?.playdates ?? DEMO_PLAYDATES } catch { return DEMO_PLAYDATES }
  })

  const addPlaydate = useCallback((playdate) => {
    setPlaydatesRaw(prev => {
      const next = [...prev, playdate]
      persist({ playdates: next })
      return next
    })
  }, [persist])

  const updatePlaydate = useCallback((id, patch) => {
    setPlaydatesRaw(prev => {
      const next = prev.map(pd => pd.id === id ? { ...pd, ...patch } : pd)
      persist({ playdates: next })
      return next
    })
  }, [persist])

  const completeOnboarding = useCallback((dogProfile, account) => {
    setOnboardingComplete(true)
    setMyDogProfileRaw(dogProfile)
    if (account) setUserAccountRaw(account)
    persist({ onboardingComplete: true, myDogProfile: dogProfile, ...(account ? { userAccount: account } : {}) })
  }, [persist])

  const resetOnboarding = useCallback(() => {
    setOnboardingComplete(false)
    setMyDogProfileRaw(null)
    try { sessionStorage.removeItem('barkside_session') } catch { /* ignore */ }
    persist({ onboardingComplete: false, myDogProfile: null })
  }, [persist])

  // Sign in for this session only — no localStorage write, clears on tab close
  const sessionSignIn = useCallback(() => {
    try { sessionStorage.setItem('barkside_session', '1') } catch { /* ignore */ }
    setOnboardingComplete(true)
  }, [])

  const markNotifRead = useCallback((id) => {
    setNotifReadIds(prev => {
      const next = new Set(prev)
      next.add(id)
      persist({ notifReadIds: [...next] })
      return next
    })
  }, [persist])

  const markAllNotifsRead = useCallback((ids) => {
    const next = new Set(ids)
    setNotifReadIds(next)
    persist({ notifReadIds: [...next] })
  }, [persist])

  // ── My active check-in ───────────────────────────────────────────────────
  const [myCheckin, setMyCheckinRaw] = useState(() => {
    try { return loadStorage()?.myCheckin ?? null } catch { return null }
  })

  // History of my past check-ins (for park history section on my profile)
  const [myCheckInHistory, setMyCheckInHistoryRaw] = useState(() => {
    try { return loadStorage()?.myCheckInHistory ?? [] } catch { return [] }
  })

  const checkIn = useCallback((parkId, parkName, vibe, conditions) => {
    const entry = { parkId, parkName, vibe, conditions: conditions ?? [], checkedInAt: new Date().toISOString() }
    setMyCheckinRaw(entry)
    persist({ myCheckin: entry })
  }, [persist])

  const checkOut = useCallback(() => {
    setMyCheckinRaw(prev => {
      if (prev) {
        // Save to history
        const historyEntry = {
          parkId: prev.parkId,
          date: new Date().toISOString().slice(0, 10),
          vibe: prev.vibe ?? 'Chill mode',
          dogCount: 0,
        }
        setMyCheckInHistoryRaw(h => {
          const next = [historyEntry, ...h].slice(0, 20)
          persist({ myCheckInHistory: next })
          return next
        })
      }
      persist({ myCheckin: null })
      return null
    })
  }, [persist])

  // Helper: how long ago was check-in
  function checkinTimeLabel(isoString) {
    if (!isoString) return 'Just now'
    const mins = Math.floor((Date.now() - new Date(isoString).getTime()) / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins} min ago`
    const hrs = Math.floor(mins / 60)
    return `${hrs} hr ago`
  }

  // Live merged object for the user's dog — reflects onboarding name + active check-in
  const myDogLive = useMemo(() => {
    const base = {
      ...myDog,
      name: myDogProfile?.name?.trim() || myDog.name,
      breed: myDogProfile?.breed?.trim() || myDog.breed,
      age: myDogProfile?.age || myDog.age,
      sex: myDogProfile?.sex || myDog.sex,
      birthday: myDogProfile?.birthday || myDog.birthday,
      gotchaDay: myDogProfile?.gotchaDay || myDog.gotchaDay,
      personality: myDogProfile?.personality?.length > 0 ? myDogProfile.personality : myDog.personality,
      hangouts: myDogProfile?.homeParkIds?.length > 0
        ? myDogProfile.homeParkIds.slice(0, 3).map(id => ({ park: id, frequency: 'Regular' }))
        : myDog.hangouts,
      parkHistory: myCheckInHistory,
      stats: {
        ...myDog.stats,
        visits: myDog.stats.visits + myCheckInHistory.length,
      },
    }
    if (myCheckin) {
      return {
        ...base,
        status: 'checked-in',
        park: myCheckin.parkName,
        parkId: myCheckin.parkId,
        vibe: myCheckin.vibe,
        conditions: myCheckin.conditions ?? [],
        checkinTime: checkinTimeLabel(myCheckin.checkedInAt),
      }
    }
    return { ...base, status: 'not-out', park: null, parkId: null, vibe: null }
  }, [myDog, myDogProfile, myCheckin, myCheckInHistory])

  const toggleBark = useCallback((key, baseCount) => {
    setBarkState(prev => {
      const cur = prev[key] ?? { count: baseCount ?? 0, barked: false }
      const next = { ...prev, [key]: { count: cur.barked ? cur.count - 1 : cur.count + 1, barked: !cur.barked } }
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
    setViewedStories(prev => { const next = new Set(prev); next.add(storyId); return next })
  }, [])

  const addZoomie = useCallback((dogId) => {
    let newBadge = null
    setZoomieState(prev => {
      const current = (prev[dogId] ?? 0) + 1
      const next = { ...prev, [dogId]: current }
      persist({ zoomieState: next })
      for (const { threshold, badge } of ZOOMIE_MILESTONES) {
        if (current === threshold) { newBadge = badge; break }
      }
      return next
    })
    return newBadge
  }, [persist])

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
        if (current === threshold) { newBadge = badge; break }
      }
      return next
    })
    return newBadge
  }, [persist])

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

  const addGuestbookEntry = useCallback((dogId, authorDogId, message) => {
    setGuestbooks(prev => {
      const entry = {
        id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorDogId,
        message,
        createdAt: new Date().toISOString(),
        pinned: false,
      }
      const next = { ...prev, [dogId]: [entry, ...(prev[dogId] ?? [])] }
      persist({ guestbooks: next })
      return next
    })
  }, [persist])

  const deleteGuestbookEntry = useCallback((dogId, entryId) => {
    setGuestbooks(prev => {
      const next = { ...prev, [dogId]: (prev[dogId] ?? []).filter(e => e.id !== entryId) }
      persist({ guestbooks: next })
      return next
    })
  }, [persist])

  const pinGuestbookEntry = useCallback((dogId, entryId) => {
    setGuestbooks(prev => {
      // Toggle: unpin all others, flip target
      const entries = (prev[dogId] ?? []).map(e => ({
        ...e,
        pinned: e.id === entryId ? !e.pinned : false,
      }))
      const next = { ...prev, [dogId]: entries }
      persist({ guestbooks: next })
      return next
    })
  }, [persist])

  const incrementProfileVisit = useCallback((dogId) => {
    const today = new Date().toISOString().slice(0, 10)
    // Read directly from storage to avoid stale closure issues
    const savedDates = loadStorage()?.myProfileViewDates ?? {}
    if (savedDates[dogId] === today) return
    setMyProfileViewDates(prev => {
      const next = { ...prev, [dogId]: today }
      persist({ myProfileViewDates: next })
      return next
    })
    setProfileVisitCounts(prev => {
      const next = { ...prev, [dogId]: (prev[dogId] ?? 0) + 1 }
      persist({ profileVisitCounts: next })
      return next
    })
  }, [persist])

  // Record a shared park day between two dogs — returns { newTier, prevTier } if tier changed
  const recordCoCheckin = useCallback((dogId1, dogId2, parkId) => {
    const today = new Date().toISOString().slice(0, 10)
    let tierChange = null
    setCoCheckins(prev => {
      const key = friendKey(dogId1, dogId2)
      const existing = prev[key] ?? { count: 0, firstDate: today, parks: {} }
      const newCount = existing.count + 1
      const newParks = { ...existing.parks, [parkId]: (existing.parks[parkId] ?? 0) + 1 }
      const prevTier = getFriendshipTier(existing.count)
      const newTier = getFriendshipTier(newCount)
      if (newTier?.tier !== prevTier?.tier) tierChange = { newTier, prevTier }
      const next = { ...prev, [key]: { count: newCount, firstDate: existing.firstDate, parks: newParks } }
      persist({ coCheckins: next })
      return next
    })
    return tierChange
  }, [persist])

  // Get friendship data between two dogs
  const getFriendship = useCallback((dogId1, dogId2) => {
    const key = friendKey(dogId1, dogId2)
    const data = coCheckins[key]
    if (!data) return null
    const tier = getFriendshipTier(data.count)
    const mostCommonParkId = Object.entries(data.parks ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
    return { ...data, tier, mostCommonParkId }
  }, [coCheckins])

  // Get all friends for a dog (that have reached at least Friends for Life tier)
  const getFriendsForLife = useCallback((dogId) => {
    return Object.entries(coCheckins)
      .filter(([key]) => key.split('-').includes(dogId))
      .map(([key, data]) => {
        const tier = getFriendshipTier(data.count)
        if (!tier) return null
        const otherId = key.split('-').find(id => id !== dogId)
        const mostCommonParkId = Object.entries(data.parks ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
        return { otherId, ...data, tier, mostCommonParkId }
      })
      .filter(Boolean)
      .sort((a, b) => b.count - a.count)
  }, [coCheckins])

  // Claim "First Pup of the Year" — idempotent, only first call per year wins
  const claimFirstPupOfYear = useCallback((dogId) => {
    const year = String(new Date().getFullYear())
    let isFirst = false
    setFirstPupOfYear(prev => {
      if (prev[year]) return prev
      isFirst = true
      const next = { ...prev, [year]: dogId }
      persist({ firstPupOfYear: next })
      return next
    })
    return isFirst
  }, [persist])

  const getFirstPupOfYear = useCallback((year) => {
    return firstPupOfYear[String(year ?? new Date().getFullYear())] ?? null
  }, [firstPupOfYear])

  return (
    <AppContext.Provider value={{
      barkState, toggleBark, initBark,
      lostDogs, reportLost, markFound,
      boneWon, claimBone,
      dogPhotos, setDogPhoto,
      feedPosts, addFeedPost,
      stories, addStory,
      viewedStories, markStoryViewed,
      zoomieState, addZoomie,
      boneStreaks, updateBoneStreak,
      holidayBadgesEarned, earnHolidayBadge,
      moodStatuses, setMoodStatus,
      profileCustomizations, setProfileCustomization,
      guestbooks, addGuestbookEntry, deleteGuestbookEntry, pinGuestbookEntry,
      profileVisitCounts, incrementProfileVisit,
      coCheckins, recordCoCheckin, getFriendship, getFriendsForLife,
      firstPupOfYear, claimFirstPupOfYear, getFirstPupOfYear,
      notifReadIds, markNotifRead, markAllNotifsRead,
      onboardingComplete, myDogProfile, userAccount, completeOnboarding, resetOnboarding, sessionSignIn,
      myCheckin, myDogLive, checkIn, checkOut, myCheckInHistory,
      playdates, addPlaydate, updatePlaydate,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
