import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import BarkButton from '../components/BarkButton'
import LostDogModal from '../components/LostDogModal'
import PlaydateModal from '../components/PlaydateModal'
import BarksideWrapped from '../components/BarksideWrapped'
import { ChevronLeftIcon, MessageIcon } from '../components/Icons'
import { followedDogs, myDog, vibeConfig, milestoneTypes, parks } from '../data/sample'
import { profileThemes, profileOverlays, accentColors, getFriendshipTier } from '../utils/season'
import ProfileCustomizer from '../components/ProfileCustomizer'
import DogCardSheet from '../components/DogCardSheet'
import { useNiko } from '../context/NikoContext'
import { useApp } from '../context/AppContext'

const TODAY_MD = (() => {
  const d = new Date()
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})()

const MOOD_PRESETS = [
  'currently dreaming about squirrels 🐿️',
  'plotting world domination 🌍',
  'professionally napping 😴',
  'zoomies incoming in T-minus 10 seconds 🌀',
  'in my villain era 😈',
  'waiting for the park gates to open 🌳',
  'obsessed with this tennis ball 🎾',
  'protecting the whole park 🛡️',
  'searching for the perfect sniff 👃',
  'living my best life 🐾',
]

const VIBE_EMOJI = {
  'Full zoomies': '⚡',
  'Chill mode':   '😌',
  'Super social': '🐾',
  'Tired pup':    '💤',
}

function formatHistoryDate(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.floor((now - d) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function gbTimeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function GuestbookSection({ dog, isMe, accentColor, allDogsList, activeDog }) {
  const { guestbooks, addGuestbookEntry, deleteGuestbookEntry, pinGuestbookEntry } = useApp()
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const entries = guestbooks[dog.id] ?? []
  const sorted = [...entries].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const handleSubmit = () => {
    const trimmed = message.trim()
    if (!trimmed) return
    addGuestbookEntry(dog.id, activeDog.id, trimmed)
    setMessage('')
    setSubmitting(true)
    setTimeout(() => setSubmitting(false), 1200)
  }

  return (
    <div className="bg-white mt-3 px-4 py-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
        <span className="text-gray-400">Guestbook 📝</span>
      </h3>
      {entries.length > 0 && (
        <p className="text-[11px] text-gray-400 mb-3">
          {entries.length} pup{entries.length !== 1 ? 's' : ''} have signed {dog.name}'s guestbook
        </p>
      )}

      {sorted.length === 0 ? (
        <div className="py-6 flex flex-col items-center text-center">
          <span className="text-2xl mb-1">📝</span>
          <p className="text-sm font-semibold text-gray-500">No one's signed the guestbook yet</p>
          <p className="text-xs text-gray-400 mt-0.5">Be the first! 🐾</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 mb-4">
          {sorted.map(entry => {
            const author = allDogsList.find(d => d.id === entry.authorDogId)
            if (!author) return null
            return (
              <div key={entry.id} className="flex gap-2.5">
                <div className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden border border-gray-100">
                  <DogAvatar dog={author} size="sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-gray-800">{author.name}</span>
                      {entry.pinned && (
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">
                          📌 Pinned
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-[10px] text-gray-400">{gbTimeAgo(entry.createdAt)}</span>
                      {isMe && (
                        <>
                          <button
                            onClick={() => pinGuestbookEntry(dog.id, entry.id)}
                            className="text-[11px] p-1 rounded text-gray-400 active:text-amber-500 transition-colors"
                            title={entry.pinned ? 'Unpin' : 'Pin to top'}
                          >
                            📌
                          </button>
                          <button
                            onClick={() => deleteGuestbookEntry(dog.id, entry.id)}
                            className="text-[11px] p-1 rounded text-gray-300 active:text-red-400 transition-colors"
                            title="Delete"
                          >
                            ✕
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mt-0.5 leading-snug">{entry.message}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Sign input — only for visitors */}
      {!isMe && (
        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold text-gray-500 mb-2">Sign the guestbook as {activeDog.name}</p>
          <div className="flex gap-2">
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value.slice(0, 150))}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmit())}
              placeholder={`Leave a message for ${dog.name}... 🐾`}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none resize-none focus:border-gray-400 transition-colors"
              rows={2}
            />
            <button
              onClick={handleSubmit}
              disabled={!message.trim()}
              className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 self-end ${
                submitting ? 'bg-green-500 text-white' : message.trim() ? 'text-white' : 'bg-gray-100 text-gray-400'
              }`}
              style={message.trim() && !submitting ? { background: accentColor } : {}}
            >
              {submitting ? '✓' : 'Sign 🐾'}
            </button>
          </div>
          <div className="flex justify-end mt-1">
            <span className="text-[10px] text-gray-300">{message.length}/150</span>
          </div>
        </div>
      )}
    </div>
  )
}

function PostDetailModal({ post, dog, accentColor, onClose }) {
  const { addFeedPost } = useApp()
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black" onClick={onClose}>
      <div className="flex items-center gap-3 px-4 py-3 safe-top" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="text-white p-1 -ml-1">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2 flex-1">
          <DogAvatar dog={dog} size="sm" />
          <div>
            <p className="font-bold text-white text-sm leading-tight">{dog.name}</p>
            <p className="text-[11px] text-white/50">{dog.breed}</p>
          </div>
        </div>
        <span className="text-[11px] text-white/40">
          {(() => {
            const d = new Date(post.createdAt)
            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          })()}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto bg-white" onClick={e => e.stopPropagation()}>
        {post.photoUrl && (
          <img src={post.photoUrl} alt="" className="w-full aspect-square object-cover" />
        )}
        <div className="px-4 pt-3 pb-6">
          <div className="flex items-center gap-3 mb-3">
            <DogAvatar dog={dog} size="md" />
            <div>
              <p className="font-bold text-gray-900 text-sm">{dog.name}</p>
              <p className="text-[11px] text-gray-400">{dog.breed} · {dog.age}yr</p>
            </div>
          </div>
          {post.caption && (
            <p className="text-sm text-gray-800 leading-relaxed mb-3">{post.caption}</p>
          )}
          {post.parkName && (
            <p className="text-xs font-semibold mb-3" style={{ color: accentColor }}>📍 {post.parkName}</p>
          )}
          {post.vibe && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 mb-3">
              {post.vibe}
            </span>
          )}
          <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
            <BarkButton dogId={post.id} baseCount={0} />
            <button className="flex items-center gap-1.5 text-gray-400">
              <MessageIcon className="w-5 h-5" />
              <span className="text-sm">0</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PostsSection({ dog, accentColor = '#1D9E75', isMe }) {
  const { feedPosts } = useApp()
  const [selectedPost, setSelectedPost] = useState(null)

  const myPosts = feedPosts.filter(p => p.dogId === dog.id).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )

  if (myPosts.length === 0) {
    return (
      <div className="bg-white mt-3 px-4 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
          <span className="text-gray-400">Posts</span>
        </h3>
        <div className="flex flex-col items-center py-8 text-center">
          <span className="text-3xl mb-2">📸</span>
          <p className="text-sm font-semibold text-gray-600">No posts yet</p>
          {isMe && <p className="text-xs text-gray-400 mt-1">Share a moment from the park!</p>}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white mt-3 px-4 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
          <span className="text-gray-400">Posts · {myPosts.length}</span>
        </h3>
        <div className="grid grid-cols-3 gap-0.5 -mx-4">
          {myPosts.map(post => (
            <button
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="relative aspect-square overflow-hidden bg-gray-100 active:opacity-80 transition-opacity"
            >
              {post.photoUrl ? (
                <img src={post.photoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-2"
                  style={{ background: `${accentColor}12` }}>
                  <p className="text-[10px] text-gray-500 font-medium text-center leading-tight line-clamp-4">
                    {post.caption}
                  </p>
                </div>
              )}
              {post.photoUrl && post.caption && (
                <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-black/40 to-transparent" />
              )}
            </button>
          ))}
        </div>
      </div>

      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          dog={dog}
          accentColor={accentColor}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </>
  )
}

function ParkHistorySection({ dog, accentColor = '#1D9E75' }) {
  const navigate = useNavigate()
  const history = dog.parkHistory ?? []

  return (
    <div className="bg-white mt-3 px-4 py-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
        <span className="text-gray-400">Park history 📍</span>
      </h3>
      {history.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="text-3xl mb-2">🐾</span>
          <p className="text-sm font-semibold text-gray-600">No park visits yet</p>
          <p className="text-xs text-gray-400 mt-1">Get out there! 🐾</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-50">
          {history.map((entry, idx) => {
            const park = parks.find(p => p.id === entry.parkId)
            if (!park) return null
            return (
              <button
                key={idx}
                onClick={() => navigate(`/map?park=${entry.parkId}`)}
                className="flex items-center gap-3 py-2.5 text-left active:bg-gray-50 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-[#e8f7f2] flex items-center justify-center flex-shrink-0 text-base">
                  {VIBE_EMOJI[entry.vibe] ?? '🐾'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{park.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {entry.vibe} · {entry.dogCount} dog{entry.dogCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{formatHistoryDate(entry.date)}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function DogProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { nikoLive } = useNiko()
  const { lostDogs, setDogPhoto, zoomieState, boneStreaks, holidayBadgesEarned, moodStatuses, setMoodStatus, profileCustomizations, setProfileCustomization, getFriendsForLife, addPlaydate, myDogLive, checkOut, feedPosts, guestbooks, addGuestbookEntry, deleteGuestbookEntry, pinGuestbookEntry, profileVisitCounts, incrementProfileVisit } = useApp()
  const photoInputRef = useRef(null)

  // Use live version for my own dog so check-in status, name, and history are always current
  const resolvedMyDog = myDogLive ?? myDog
  const allDogs = [nikoLive, ...followedDogs, resolvedMyDog]
  const dog = allDogs.find(d => d.id === id)

  const [following, setFollowing] = useState(id !== myDog.id)
  const [showLostModal, setShowLostModal] = useState(false)
  const [showPlaydateModal, setShowPlaydateModal] = useState(false)
  const [showCustomize, setShowCustomize] = useState(false)
  const [moodInput, setMoodInput] = useState('')
  const [editingMood, setEditingMood] = useState(false)
  const [showWrapped, setShowWrapped] = useState(false)
  const [wrappedYear, setWrappedYear] = useState(new Date().getFullYear() - 1)
  const [profileTab, setProfileTab] = useState('posts')
  const [showDogCard, setShowDogCard] = useState(false)

  // Increment visitor counter once per unique day (never on your own profile)
  useEffect(() => {
    if (dog && id !== myDog.id) incrementProfileVisit(dog.id)
  }, [dog?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setDogPhoto(dog.id, ev.target.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  if (!dog) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p className="text-4xl mb-2">🐾</p>
        <p className="font-medium">Dog not found</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-sm text-[#1D9E75] font-semibold">Go back</button>
      </div>
    )
  }

  const isMe = id === myDog.id
  const vibe = dog.vibe ? vibeConfig[dog.vibe] : null
  const friends = (dog.friends || [])
    .map(fid => allDogs.find(d => d.id === fid))
    .filter(Boolean)

  const sexLabel = dog.sex === 'male' ? '♂' : '♀'
  const isSenior = (dog.age ?? 0) >= 8

  const joinedLabel = (() => {
    if (!dog.joinedAt) return null
    const diffDays = Math.floor((Date.now() - new Date(dog.joinedAt).getTime()) / 86400000)
    if (diffDays === 0) return 'Joined today 🐾'
    if (diffDays < 30) return `Joined ${diffDays}d ago`
    if (diffDays < 365) return `Joined ${Math.floor(diffDays / 30)}mo ago`
    return `Joined ${Math.floor(diffDays / 365)}yr ago`
  })()
  const isLost = !!lostDogs[dog.id]
  const isBirthday = dog.birthday === TODAY_MD
  const isGotchaDay = dog.gotchaDay === TODAY_MD

  // Dynamic data from context
  const zoomieCount = zoomieState[dog.id] ?? 0
  const streak = boneStreaks[dog.id] ?? { current: 0, best: 0 }
  const earnedHolidayBadges = holidayBadgesEarned[dog.id] ?? []
  const currentMood = moodStatuses[dog.id] ?? dog.moodStatus ?? null
  const customization = profileCustomizations[dog.id] ?? {}
  const profileEmoji = customization.profileEmoji ?? null
  const accentColor = customization.accentColor ?? '#1D9E75'
  const profileThemeKey = customization.theme ?? 'classic'
  const profileTheme = profileThemes[profileThemeKey] ?? profileThemes.classic
  const profileOverlayKey = customization.overlay ?? null
  const profileOverlay = profileOverlayKey ? profileOverlays[profileOverlayKey] : null

  // All milestones: from dog data + earned holiday badges
  const allMilestoneKeys = [
    ...(dog.milestones ?? []),
    ...earnedHolidayBadges,
  ]

  // Friends for Life
  const lifeFriends = getFriendsForLife(dog.id)
  const allDogsList = [nikoLive, ...followedDogs, myDog]

  // Show Wrapped button in December and January
  const currentMonth = new Date().getMonth()
  const isWrappedSeason = currentMonth === 11 || currentMonth === 0

  const handleSaveMood = () => {
    if (moodInput.trim()) {
      setMoodStatus(dog.id, moodInput.trim())
    }
    setEditingMood(false)
    setMoodInput('')
  }

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1 -ml-1 rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeftIcon className="w-5 h-5 text-gray-700" />
        </button>
        <span className="font-bold text-gray-900">{dog.name}{profileEmoji ? ` ${profileEmoji}` : ''}</span>
        {isLost && (
          <span className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold border border-red-200">
            🚨 Lost
          </span>
        )}
      </div>

      {/* Hero with profile theme background + optional overlay */}
      <div className="pb-4 relative overflow-hidden" style={profileTheme.style}>
        {profileOverlay && (
          <div className="absolute inset-0 pointer-events-none" style={{ ...profileOverlay.style, opacity: 0.5 }} />
        )}
        <div className="relative z-10 flex flex-col items-center pt-6 pb-2 px-4">
          <div className="relative" style={{ filter: 'drop-shadow(0 10px 28px rgba(0,0,0,0.28))' }}>
            <DogAvatar dog={dog} size="2xl" showStatus />
            {dog.status === 'checked-in' && (
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-white text-[11px] font-black">✓</span>
              </div>
            )}
            {isMe && (
              <>
                <button
                  onClick={() => photoInputRef.current?.click()}
                  className="absolute bottom-1 right-1 w-9 h-9 rounded-full border-2 border-white flex items-center justify-center shadow-md active:scale-90 transition-transform"
                  style={{ background: accentColor }}
                  title="Change profile photo"
                >
                  <span className="text-base">📷</span>
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoFile}
                />
              </>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3">
            <h1 className="text-2xl font-black" style={{ color: accentColor }}>{dog.name}</h1>
            {profileEmoji && <span className="text-xl">{profileEmoji}</span>}
            {dog.isMascot && <span className="text-xl">⭐</span>}
            {isSenior && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
                🐾 Senior
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {dog.breed} · {dog.age}yr · {sexLabel}
          </p>
          {joinedLabel && (
            <p className="text-xs text-gray-400 mt-1">{joinedLabel}{dog.isMascot ? ' · Barkside\'s founding pup' : ''}</p>
          )}

          {/* Mood status */}
          {currentMood && !editingMood && (
            <div className="mt-2 flex items-center gap-2">
              <p className="text-xs text-purple-500 italic">{dog.name} is... {currentMood}</p>
              {isMe && (
                <button onClick={() => { setMoodInput(currentMood); setEditingMood(true) }} className="text-[10px] text-gray-400 hover:text-gray-600">✏️</button>
              )}
            </div>
          )}
          {isMe && !currentMood && !editingMood && (
            <button onClick={() => setEditingMood(true)} className="mt-2 text-xs text-purple-400 italic hover:text-purple-600">
              + Set a mood status...
            </button>
          )}
          {isMe && editingMood && (
            <div className="mt-2 w-full">
              <div className="flex gap-2 mb-2">
                <input
                  autoFocus
                  value={moodInput}
                  onChange={e => setMoodInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSaveMood()}
                  placeholder="currently dreaming about squirrels..."
                  className="flex-1 text-xs border border-purple-200 rounded-full px-3 py-1.5 outline-none focus:border-purple-400"
                />
                <button onClick={handleSaveMood} className="px-3 py-1 bg-purple-500 text-white text-xs rounded-full font-bold">Save</button>
                <button onClick={() => setEditingMood(false)} className="px-3 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">Cancel</button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_PRESETS.map(preset => (
                  <button key={preset} onClick={() => { setMoodStatus(dog.id, preset); setEditingMood(false) }}
                    className="text-[10px] px-2 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-600 hover:bg-purple-100">
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Birthday banner */}
          {isBirthday && (
            <div className="mt-3 w-full px-4 py-2.5 bg-pink-50 rounded-2xl border border-pink-200 flex items-center gap-2">
              <span className="text-lg">🎂</span>
              <div className="flex-1">
                <p className="text-sm font-black text-pink-700">Happy Birthday, {dog.name}!</p>
                <p className="text-xs text-pink-500 mt-0.5">Bark to wish them a happy birthday 🐾</p>
              </div>
            </div>
          )}

          {/* Gotcha Day banner */}
          {isGotchaDay && (
            <div className="mt-3 w-full px-4 py-2.5 bg-purple-50 rounded-2xl border border-purple-200 flex items-center gap-2">
              <span className="text-lg">🏠</span>
              <div className="flex-1">
                <p className="text-sm font-black text-purple-700">Gotcha Day!</p>
                <p className="text-xs text-purple-500 mt-0.5">Forever home anniversary — bark to celebrate!</p>
              </div>
            </div>
          )}

          {/* Lost dog banner */}
          {isLost && (
            <div className="mt-3 w-full px-4 py-2.5 bg-red-50 rounded-2xl border border-red-300 flex items-center gap-2">
              <span className="text-lg">🚨</span>
              <div className="flex-1">
                <p className="text-sm font-black text-red-700">{dog.name} is reported missing</p>
                <p className="text-xs text-red-500 mt-0.5">Alert active · Barkside users notified</p>
              </div>
            </div>
          )}

          {/* Checked-in banner */}
          {dog.status === 'checked-in' && (
            <div className="mt-3 w-full px-4 py-2.5 rounded-2xl border flex items-center gap-2"
              style={{ background: `${accentColor}15`, borderColor: `${accentColor}40` }}>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold" style={{ color: accentColor }}>At {dog.park}</p>
                {vibe && (
                  <p className="text-xs mt-0.5" style={{ color: accentColor }}>
                    {vibe.emoji} {dog.vibe} · {dog.checkinTime}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Home resting banner */}
          {dog.homeResting && (
            <div className="mt-3 w-full px-4 py-2.5 bg-gray-100 rounded-2xl border border-gray-200 flex items-center gap-2">
              <span className="text-base">🌙</span>
              <p className="text-sm font-semibold text-gray-600">Home resting 🐾 — back tomorrow!</p>
            </div>
          )}

          {/* Actions — visitor profile */}
          {!isMe && (
            <div className="flex flex-col gap-2 mt-4 w-full">
              <div className="flex gap-3">
                <button
                  onClick={() => setFollowing(f => !f)}
                  className={`flex-1 py-2.5 rounded-2xl font-bold text-sm transition-all active:scale-95 border-2 ${
                    following
                      ? 'bg-white border-[#1D9E75] text-[#1D9E75]'
                      : 'text-white border-[#1D9E75]'
                  }`}
                  style={!following ? { background: accentColor, borderColor: accentColor } : {}}
                >
                  {following ? '✓ Following' : '+ Follow'}
                </button>
                <button className="flex-1 py-2.5 rounded-2xl font-bold text-sm border-2 border-gray-200 text-gray-700 flex items-center justify-center gap-2 active:scale-95 transition-transform">
                  <MessageIcon className="w-4 h-4" />
                  Message
                </button>
              </div>
              <button
                onClick={() => setShowPlaydateModal(true)}
                className="w-full py-2.5 rounded-2xl font-bold text-sm border-2 border-emerald-200 text-emerald-700 bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                📅 Request a playdate
              </button>
              <button
                onClick={() => setShowLostModal(true)}
                className={`w-full py-2 rounded-2xl font-semibold text-xs border active:scale-95 transition-all ${
                  isLost
                    ? 'bg-red-600 text-white border-red-600'
                    : 'border-red-200 text-red-400 bg-red-50/60'
                }`}
              >
                {isLost ? '🚨 Manage Lost Dog Alert' : '🚨 Report Lost Dog'}
              </button>
            </div>
          )}

          {/* Actions — my own profile */}
          {isMe && (
            <div className="mt-4 w-full flex flex-col gap-3">
              {/* Primary action */}
              {dog.status === 'checked-in' ? (
                <button
                  onClick={() => { checkOut(); navigate('/home') }}
                  className="w-full py-4 rounded-2xl font-black text-base text-white active:scale-95 transition-all"
                  style={{ background: accentColor, boxShadow: `0 6px 20px ${accentColor}50` }}
                >
                  👋 Check out of {dog.park}
                </button>
              ) : (
                <button
                  onClick={() => navigate('/home')}
                  className="w-full py-4 rounded-2xl font-black text-base text-white active:scale-95 transition-all"
                  style={{ background: accentColor, boxShadow: `0 6px 20px ${accentColor}50` }}
                >
                  🐾 Check in at a park
                </button>
              )}

              {/* Secondary icon row */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDogCard(true)}
                  className="flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl bg-white/70 border border-black/8 active:scale-95 transition-transform"
                >
                  <span className="text-xl">🐾</span>
                  <span className="text-[10px] font-semibold text-gray-600">Share Card</span>
                </button>
                <button
                  onClick={() => setShowCustomize(true)}
                  className="flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl bg-white/70 border border-black/8 active:scale-95 transition-transform"
                >
                  <span className="text-xl">🎨</span>
                  <span className="text-[10px] font-semibold text-gray-600">Customize</span>
                </button>
                <button
                  onClick={() => setShowLostModal(true)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border active:scale-95 transition-transform ${
                    isLost
                      ? 'bg-red-100 border-red-200'
                      : 'bg-white/70 border-black/8'
                  }`}
                >
                  <span className="text-xl">🚨</span>
                  <span className={`text-[10px] font-semibold ${isLost ? 'text-red-600' : 'text-gray-600'}`}>
                    {isLost ? 'Lost Alert' : 'Lost Dog'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="relative z-10 mx-4 mt-4 bg-white/70 backdrop-blur rounded-2xl py-4 px-2 border border-white/50">
          <div className="flex divide-x divide-gray-200">
            <div className="flex-1 flex flex-col items-center gap-0.5">
              <span className="text-xl font-black" style={{ color: accentColor }}>{dog.stats.visits}</span>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">Park visits</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-0.5">
              <span className="text-xl font-black" style={{ color: accentColor }}>{dog.stats.followers}</span>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">Followers</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-0.5">
              <span className="text-xl font-black" style={{ color: accentColor }}>{zoomieCount > 0 ? zoomieCount : dog.stats.palMatches}</span>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">
                {zoomieCount > 0 ? '🌀 Zoomies' : 'Pal matches'}
              </span>
            </div>
          </div>
          {/* Bone streak */}
          {streak.current > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-center gap-3">
              <div className="flex flex-col items-center">
                <span className="text-lg font-black text-amber-600">🦴 {streak.current}</span>
                <span className="text-[10px] text-gray-500">Day streak</span>
              </div>
              {streak.best > 0 && (
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-gray-700">{streak.best}</span>
                  <span className="text-[10px] text-gray-500">Best streak</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Visitor counter */}
      {(profileVisitCounts[dog.id] ?? 0) > 0 && (
        <div className="bg-white pb-2 flex justify-center">
          <p className="text-[11px] text-gray-400">👀 {profileVisitCounts[dog.id]} pup{profileVisitCounts[dog.id] !== 1 ? 's' : ''} have sniffed this profile</p>
        </div>
      )}

      {/* Accent color strip */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(to right, ${accentColor}, ${accentColor}88, transparent)` }} />

      {/* Bark button */}
      <div className="bg-white px-4 py-3 flex items-center gap-4">
        <BarkButton dogId={dog.id} baseCount={dog.barks ?? 0} />
        <button className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
          <MessageIcon className="w-5 h-5" />
          <span>{dog.comments ?? 0}</span>
        </button>
        {zoomieCount > 0 && (
          <span className="ml-auto text-xs text-purple-500 font-semibold">🌀 {zoomieCount} lifetime zoomies</span>
        )}
      </div>

      {/* Milestones — core badges */}
      {allMilestoneKeys.length > 0 && (
        <div className="bg-white mt-3 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
            <span className="text-gray-400">Milestones</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {allMilestoneKeys.map((key, idx) => {
              const m = milestoneTypes[key]
              if (!m) return null
              const isHoliday = earnedHolidayBadges.includes(key)
              return (
                <span
                  key={`${key}-${idx}`}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    isHoliday
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-[#e8f7f2] text-[#156844] border-[#c3e9da]'
                  }`}
                >
                  <span>{m.emoji}</span> {m.label}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Personality */}
      {dog.personality && dog.personality.length > 0 && (
        <div className="bg-white mt-3 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
            <span className="text-gray-400">Personality</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {dog.personality.map(({ label, type }) => (
              <span
                key={label}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  type === 'positive'
                    ? 'bg-[#e8f7f2] text-[#156844] border-[#c3e9da]'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {type === 'headsup' ? '⚠ ' : ''}{label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Hangout spots */}
      {dog.hangouts && dog.hangouts.length > 0 && (
        <div className="bg-white mt-3 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
            <span className="text-gray-400">Hangout spots</span>
          </h3>
          <div className="flex flex-col gap-2">
            {dog.hangouts.map(({ park, frequency }) => (
              <div key={park} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#e8f7f2] flex items-center justify-center">
                    <span className="text-base">🌳</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-800">{park}</span>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  frequency === 'Regular' ? 'bg-[#e8f7f2] text-[#1D9E75]' : 'bg-gray-100 text-gray-500'
                }`}>
                  {frequency}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Park friends */}
      {friends.length > 0 && (
        <div className="bg-white mt-3 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
            <span className="text-gray-400">Park friends</span>
          </h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {friends.map(friend => (
              <Link key={friend.id} to={`/dog/${friend.id}`} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <DogAvatar dog={friend} size="md" showStatus ring />
                <span className="text-[10px] text-gray-600 font-medium text-center max-w-[52px] truncate">
                  {friend.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Friends for Life section */}
      {lifeFriends.length > 0 && (
        <div className="bg-white mt-3 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: accentColor }} />
            <span className="text-gray-400">Friends for Life 💛</span>
          </h3>
          <div className="flex flex-col gap-3">
            {lifeFriends.map(({ otherId, count, firstDate, mostCommonParkId, tier }) => {
              const friend = allDogsList.find(d => d.id === otherId)
              if (!friend) return null
              const bondPark = parks.find(p => p.id === mostCommonParkId)
              const isLegendary = tier?.tier === 'legendary-bond'
              return (
                <Link key={otherId} to={`/dog/${otherId}`}
                  className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all ${
                    isLegendary
                      ? 'bg-yellow-50 border-yellow-300'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}>
                  <DogAvatar dog={friend} size="md" showStatus />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-gray-900 text-sm">{friend.name}</p>
                      <span className="text-base">{tier?.emoji}</span>
                    </div>
                    <p className="text-xs font-semibold text-amber-700">{tier?.label}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {count} shared park day{count !== 1 ? 's' : ''}
                      {bondPark ? ` · bonded at ${bondPark.name}` : ''}
                    </p>
                    {firstDate && (
                      <p className="text-[10px] text-gray-400">
                        Friends since {new Date(firstDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                  {isLegendary && (
                    <span className="text-xl animate-golden-sparkle flex-shrink-0">👑</span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Guestbook */}
      <GuestbookSection
        dog={dog}
        isMe={isMe}
        accentColor={accentColor}
        allDogsList={allDogsList}
        activeDog={resolvedMyDog}
      />

      {/* Barkside Wrapped */}
      {isWrappedSeason && (
        <div className="bg-white mt-3 px-4 py-4">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex-1">Barkside Wrapped 🎁</h3>
          </div>
          <div className="flex flex-col gap-2">
            {[new Date().getFullYear() - 1, new Date().getFullYear() - 2].map(yr => (
              <button key={yr} onClick={() => { setWrappedYear(yr); setShowWrapped(true) }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-amber-200 bg-amber-50/50 text-left active:scale-95 transition-transform">
                <span className="text-2xl">🎁</span>
                <div className="flex-1">
                  <p className="font-bold text-gray-900 text-sm">{dog.name}'s {yr} Wrapped</p>
                  <p className="text-xs text-amber-700">Your year in Barkside 🐾</p>
                </div>
                <span className="text-amber-400 text-sm">→</span>
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center">
            Niko says: "It's that time of year Denver! 🎁 See how your pup's year stacked up!"
          </p>
        </div>
      )}

      {/* Posts / Park History tab switcher */}
      <div className="bg-white mt-3 border-b border-gray-100">
        <div className="flex">
          {[
            { key: 'posts', label: '⊞ Posts' },
            { key: 'history', label: '📍 History' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setProfileTab(tab.key)}
              className={`flex-1 py-3 text-xs font-bold tracking-wide uppercase transition-colors ${
                profileTab === tab.key
                  ? 'border-b-2 text-gray-900'
                  : 'text-gray-400'
              }`}
              style={profileTab === tab.key ? { borderColor: accentColor } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {profileTab === 'posts' && (
        <PostsSection dog={dog} accentColor={accentColor} isMe={isMe} />
      )}
      {profileTab === 'history' && (
        <ParkHistorySection dog={dog} accentColor={accentColor} />
      )}

      {showLostModal && (
        <LostDogModal dog={dog} onClose={() => setShowLostModal(false)} />
      )}

      {showPlaydateModal && (
        <PlaydateModal
          myDog={myDog}
          targetDog={dog}
          onSend={(pd) => { addPlaydate(pd) }}
          onClose={() => setShowPlaydateModal(false)}
        />
      )}

      {showCustomize && (
        <ProfileCustomizer
          dog={dog}
          current={customization}
          onSave={(patch) => {
            setProfileCustomization(dog.id, patch)
            setShowCustomize(false)
          }}
          onClose={() => setShowCustomize(false)}
        />
      )}

      {showWrapped && (
        <BarksideWrapped dog={dog} year={wrappedYear} onClose={() => setShowWrapped(false)} />
      )}

      {showDogCard && (
        <DogCardSheet
          dog={dog}
          accentColor={accentColor}
          profileThemeStyle={profileTheme.style}
          profileOverlayStyle={profileOverlay?.style ?? null}
          profileEmoji={profileEmoji}
          lifeFriends={lifeFriends}
          allDogsList={allDogsList}
          boneStreak={streak}
          onClose={() => setShowDogCard(false)}
        />
      )}
    </div>
  )
}
