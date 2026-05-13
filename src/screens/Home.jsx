import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import BarkButton from '../components/BarkButton'
import ComposePostSheet from '../components/ComposePostSheet'
import StoryViewer from '../components/StoryViewer'
import nikoLogo from '../niko-logo.png'
import { BellIcon, MessageIcon, PlusIcon } from '../components/Icons'
import { followedDogs, myDog, vibeConfig, parks, milestoneTypes, getDailyHint, firstSniffEvents } from '../data/sample'
import { useNiko } from '../context/NikoContext'
import { useApp } from '../context/AppContext'

function StoryRing({ hasStory, isCheckedIn, viewed, children }) {
  if (!hasStory && !isCheckedIn) return <>{children}</>
  const bg = (() => {
    if (hasStory && isCheckedIn) {
      return 'conic-gradient(from -90deg, #bc1888 0deg, #dc2743 55deg, #f09433 160deg, transparent 160deg 200deg, #22c55e 200deg 355deg, transparent 355deg 360deg)'
    }
    if (hasStory) {
      return viewed
        ? 'linear-gradient(135deg, #9ca3af, #d1d5db)'
        : 'linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)'
    }
    return '#22c55e'
  })()
  return (
    <div className="rounded-full" style={{ padding: 2.5, background: bg, opacity: viewed && hasStory && !isCheckedIn ? 0.5 : 1 }}>
      <div className="rounded-full bg-white" style={{ padding: 2 }}>{children}</div>
    </div>
  )
}

const TODAY = new Date()
const TODAY_MD = `${String(TODAY.getMonth() + 1).padStart(2, '0')}-${String(TODAY.getDate()).padStart(2, '0')}`

function timeAgo(ms) {
  const diff = Math.floor((Date.now() - ms) / 60000)
  if (diff < 1) return 'Just now'
  if (diff < 60) return `${diff}m ago`
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
  return '1d ago'
}

function VibePill({ vibe }) {
  const cfg = vibeConfig[vibe]
  if (!cfg) return null
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      {cfg.emoji} {vibe}
    </span>
  )
}

// ── Check-in card — clean white with left accent bar ──────────────────────────
function CheckinCard({ dog, sortTime }) {
  const navigate = useNavigate()
  const isActive = dog.status === 'checked-in'
  const isSenior = (dog.age ?? 0) >= 8
  const accentColor = isActive ? '#1D9E75' : '#d1d5db'

  return (
    <div className={`rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex ${isActive ? 'bg-white' : 'bg-gray-50'}`}>
      <div className="w-1 flex-shrink-0 rounded-l-2xl" style={{ background: accentColor }} />
      <div className="flex-1 min-w-0">
        <div className="p-4 pb-3">
          <div className="flex items-start gap-3">
            <Link to={`/dog/${dog.id}`} className={`flex-shrink-0 ${!isActive ? 'opacity-60' : ''}`}>
              <DogAvatar dog={dog} size="md" showStatus />
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Link to={`/dog/${dog.id}`} className="font-bold text-gray-900 truncate hover:text-[#1D9E75] transition-colors">
                    {dog.name}
                  </Link>
                  {dog.isMascot && <span className="text-xs flex-shrink-0">⭐</span>}
                  {isSenior && (
                    <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full border border-gray-200 flex-shrink-0">
                      Senior
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-gray-400 flex-shrink-0">{timeAgo(sortTime)}</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">{dog.breed} · {dog.age}yr</p>
              {isActive ? (
                <p className="text-xs text-[#1D9E75] font-semibold mt-1">📍 {dog.park}</p>
              ) : (
                <p className="text-xs text-gray-400 mt-1 italic">Earlier at {dog.lastSeen}</p>
              )}
            </div>
          </div>
          {isActive && dog.vibe && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <VibePill vibe={dog.vibe} />
              {(dog.conditions ?? []).map(c => (
                <span key={c} className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-50 border border-gray-200 text-gray-600">{c}</span>
              ))}
            </div>
          )}
        </div>
        <div className="px-4 pb-3 flex items-center gap-3 border-t border-gray-50">
          <BarkButton dogId={dog.id} baseCount={dog.barks ?? 0} />
          <button className="flex items-center gap-1 text-sm font-medium text-gray-400">
            <MessageIcon className="w-4 h-4" />
            <span className="text-xs">{dog.comments ?? 0}</span>
          </button>
          {isActive && (
            <button
              onClick={() => navigate('/checkin', { state: { parkId: dog.parkId } })}
              className="ml-auto px-3 py-1 rounded-full bg-[#e8f7f2] text-[#1D9E75] text-xs font-bold active:scale-95 transition-all"
            >
              🐾 Join
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Bone of the Day — rich amber announcement card ────────────────────────────
function BoneAnnounceCard({ bonePark, nikoLive }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)' }} className="px-4 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black text-amber-900/60 uppercase tracking-widest">🦴 Bone of the Day</span>
          <span className="ml-auto text-[11px] text-amber-900/50">This morning</span>
        </div>
        <p className="text-amber-950/60 text-xs font-bold uppercase tracking-wide mb-1">Today's bone is buried at</p>
        <p className="text-white font-black text-2xl leading-tight drop-shadow">{bonePark.name}</p>
        <p className="text-amber-100/80 text-sm mt-1.5">First pup to check in wins it 🐾</p>
        {getDailyHint(bonePark) && (
          <p className="text-amber-900/60 text-xs mt-2 leading-snug italic">"{getDailyHint(bonePark)}"</p>
        )}
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-amber-100">
        <Link to="/dog/niko" className="flex-shrink-0">
          <DogAvatar dog={nikoLive} size="sm" showStatus />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-700">
            <Link to="/dog/niko" className="font-bold hover:text-amber-600">Niko</Link>
            {' '}just buried it · Who's got the nose?
          </p>
        </div>
        <Link
          to="/map"
          className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold text-white active:scale-95 transition-all"
          style={{ background: '#d97706' }}
        >
          🗺 Map
        </Link>
      </div>
      <div className="bg-white px-4 pb-3 pt-2.5 flex items-center gap-3">
        <BarkButton dogId="niko" baseCount={nikoLive.barks ?? 0} />
        <button className="flex items-center gap-1 text-sm font-medium text-gray-400">
          <MessageIcon className="w-4 h-4" />
          <span className="text-xs">24</span>
        </button>
      </div>
    </div>
  )
}

// ── Bone Found — gold celebration card ───────────────────────────────────────
function BoneFoundCard({ winner, bonePark, sortTime }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 40%, #d97706 100%)' }} className="px-4 py-4 text-center">
        <p className="text-amber-900/60 text-[10px] font-black uppercase tracking-widest mb-1">🦴 Bone Claimed!</p>
        <Link to={`/dog/${winner.id}`} className="inline-block mt-1">
          <DogAvatar dog={winner} size="xl" ring />
        </Link>
        <p className="text-amber-950 font-black text-xl mt-2 drop-shadow-sm">
          <Link to={`/dog/${winner.id}`}>{winner.name}</Link> found the bone!
        </p>
        <p className="text-amber-900/70 text-xs mt-0.5">First to check in at {bonePark.name}</p>
        <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-900/15 text-amber-900 text-[11px] font-bold">
          🏅 Earned: Bone Digger badge
        </span>
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        <BarkButton dogId={winner.id} baseCount={winner.barks ?? 0} />
        <span className="ml-auto text-[11px] text-gray-400">{timeAgo(sortTime)}</span>
      </div>
    </div>
  )
}

// ── Pack Mode — full-green alert card ────────────────────────────────────────
function PackCard({ packDogs, park }) {
  const navigate = useNavigate()
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #1D9E75 0%, #157a5c 100%)' }} className="px-4 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
          <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Live · Pack Mode</span>
        </div>
        <p className="text-white font-black text-xl leading-tight mb-1">
          🐺 The pack is at<br />{park.name}!
        </p>
        <p className="text-white/60 text-xs mb-4">{packDogs.length} of your pals are here right now</p>
        <div className="flex gap-3">
          {packDogs.slice(0, 5).map(dog => (
            <Link key={dog.id} to={`/dog/${dog.id}`} className="flex flex-col items-center gap-1">
              <div className="rounded-full p-0.5 bg-white/25">
                <div className="rounded-full bg-white p-0.5">
                  <DogAvatar dog={dog} size="sm" />
                </div>
              </div>
              <span className="text-[9px] text-white/70 font-medium max-w-[36px] truncate text-center">{dog.name}</span>
            </Link>
          ))}
          {packDogs.length > 5 && (
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-black text-white">
                +{packDogs.length - 5}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="bg-white px-4 py-3">
        <button
          onClick={() => navigate('/checkin', { state: { parkId: park.id } })}
          className="w-full py-2.5 rounded-xl bg-[#1D9E75] text-white font-bold text-sm active:scale-95 transition-transform"
        >
          🐾 Join the pack!
        </button>
      </div>
    </div>
  )
}

// ── Birthday — festive gradient hero card ─────────────────────────────────────
function BirthdayCard({ dog, sortTime }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(140deg, #f472b6 0%, #ec4899 45%, #db2777 100%)' }} className="px-4 pt-5 pb-5 flex flex-col items-center text-center">
        <div className="flex gap-3 mb-4">
          {['🎈', '🎉', '🎂', '🎉', '🎈'].map((e, i) => (
            <span key={i} className="text-lg leading-none">{e}</span>
          ))}
        </div>
        <Link to={`/dog/${dog.id}`}>
          <div className="rounded-full p-1 bg-white/30">
            <div className="rounded-full bg-white p-0.5">
              <DogAvatar dog={dog} size="xl" />
            </div>
          </div>
        </Link>
        <p className="text-white font-black text-2xl mt-3 drop-shadow">
          {dog.name}'s Birthday! 🎉
        </p>
        <p className="text-white/80 text-sm mt-1">{dog.breed} · Turning {dog.age} today!</p>
        <div className="flex gap-3 mt-4">
          {['🎈', '🎉', '🎂', '🎉', '🎈'].map((e, i) => (
            <span key={i} className="text-lg leading-none">{e}</span>
          ))}
        </div>
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-t border-pink-100">
        <BarkButton dogId={dog.id} baseCount={dog.barks ?? 0} />
        <p className="text-xs font-semibold text-pink-500 ml-1">Bark to wish them happy birthday 🐾</p>
        <span className="ml-auto text-[11px] text-gray-400">{timeAgo(sortTime)}</span>
      </div>
    </div>
  )
}

// ── Gotcha Day — warm purple hero card ────────────────────────────────────────
function GotchaCard({ dog, sortTime }) {
  const adoptionYear = dog.joinedAt ? new Date(dog.joinedAt).getFullYear() : null
  const years = adoptionYear ? (TODAY.getFullYear() - adoptionYear) : null
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(140deg, #818cf8 0%, #6366f1 45%, #4f46e5 100%)' }} className="px-4 pt-5 pb-6 flex flex-col items-center text-center">
        <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mb-3">🏠 Gotcha Day!</p>
        {years && (
          <div className="mb-3 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black">
            Year {years} in their forever home 💜
          </div>
        )}
        <Link to={`/dog/${dog.id}`}>
          <div className="rounded-full p-1 bg-white/30">
            <div className="rounded-full bg-white p-0.5">
              <DogAvatar dog={dog} size="xl" />
            </div>
          </div>
        </Link>
        <p className="text-white font-black text-2xl mt-3 drop-shadow">
          {dog.name}'s Gotcha Day! 🏠
        </p>
        <p className="text-white/80 text-sm mt-1">{dog.breed} · Adopted this day{years ? ` ${years} year${years !== 1 ? 's' : ''} ago` : ''}</p>
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-t border-indigo-100">
        <BarkButton dogId={dog.id} baseCount={dog.barks ?? 0} />
        <p className="text-xs font-semibold text-indigo-500 ml-1">Bark to celebrate! 🐾</p>
        <span className="ml-auto text-[11px] text-gray-400">{timeAgo(sortTime)}</span>
      </div>
    </div>
  )
}

// ── Milestone — teal achievement card ────────────────────────────────────────
function MilestoneCard({ dog, milestoneKey, sortTime }) {
  const milestone = milestoneTypes[milestoneKey]
  if (!milestone) return null
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
      <div style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }} className="px-4 py-3 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-white/25 ring-2 ring-yellow-300/80 flex items-center justify-center text-2xl flex-shrink-0 shadow-lg">
          {milestone.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">🏆 Achievement Unlocked</p>
          <p className="text-white font-black text-base leading-tight">{milestone.label}</p>
        </div>
      </div>
      <div className="p-4 flex items-center gap-3">
        <Link to={`/dog/${dog.id}`} className="flex-shrink-0">
          <DogAvatar dog={dog} size="md" ring />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900">
            <Link to={`/dog/${dog.id}`} className="hover:text-[#1D9E75]">{dog.name}</Link> earned it!
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{milestone.desc}</p>
        </div>
        <span className="text-[11px] text-gray-400 flex-shrink-0">{timeAgo(sortTime)}</span>
      </div>
      <div className="px-4 pb-3 border-t border-gray-50 pt-2">
        <BarkButton dogId={dog.id} baseCount={dog.barks ?? 0} />
      </div>
    </div>
  )
}

// ── First Sniff — sky card ────────────────────────────────────────────────────
function FirstSniffCard({ dog1, dog2, park, sortTime }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)' }} className="px-4 py-2.5 flex items-center gap-2">
        <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">👃 First Sniff!</span>
        <span className="ml-auto text-[11px] text-white/60">{timeAgo(sortTime)}</span>
      </div>
      <div className="bg-white px-4 py-4">
        <div className="flex items-center justify-center gap-4 mb-2.5">
          <div className="flex flex-col items-center gap-1.5">
            <Link to={`/dog/${dog1.id}`}><DogAvatar dog={dog1} size="md" ring /></Link>
            <span className="text-[11px] font-bold text-gray-800">{dog1.name}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-2xl leading-none">💞</span>
            <span className="text-[9px] font-black text-sky-400 uppercase tracking-wide">just met</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Link to={`/dog/${dog2.id}`}><DogAvatar dog={dog2} size="md" ring /></Link>
            <span className="text-[11px] font-bold text-gray-800">{dog2.name}</span>
          </div>
        </div>
        <p className="text-xs text-center text-gray-400 font-medium">First time meeting at {park.name}!</p>
      </div>
    </div>
  )
}

// ── User photo / check-in post card ──────────────────────────────────────────
function UserPostCard({ post }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {post.photoUrl && (
        <img src={post.photoUrl} alt="" className="w-full aspect-[4/3] object-cover" />
      )}
      <div className="p-4 pb-2">
        <div className="flex items-start gap-3">
          <Link to={`/dog/${myDog.id}`} className="flex-shrink-0">
            <DogAvatar dog={myDog} size="md" showStatus />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <Link to={`/dog/${myDog.id}`} className="font-bold text-gray-900 hover:text-[#1D9E75] transition-colors">
                {myDog.name}
              </Link>
              <span className="text-[11px] text-gray-400 flex-shrink-0">
                {timeAgo(new Date(post.createdAt).getTime())}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{myDog.breed} · {myDog.age}yr</p>
            {post.parkName && (
              <p className="text-xs text-[#1D9E75] font-semibold mt-0.5">📍 {post.parkName}</p>
            )}
          </div>
        </div>
        {post.caption && (
          <p className="text-sm text-gray-800 mt-3 leading-relaxed">{post.caption}</p>
        )}
        {post.vibe && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            <VibePill vibe={post.vibe} />
            {(post.conditions ?? []).map(c => (
              <span key={c} className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-50 border border-gray-200 text-gray-600">{c}</span>
            ))}
          </div>
        )}
      </div>
      <div className="px-4 pb-3 flex items-center gap-3 border-t border-gray-50 pt-2">
        <BarkButton dogId={post.id} baseCount={0} />
        <button className="flex items-center gap-1 text-sm font-medium text-gray-400">
          <MessageIcon className="w-4 h-4" />
          <span className="text-xs">0</span>
        </button>
      </div>
    </div>
  )
}

// ── Parse relative time string → ms ago ──────────────────────────────────────
function parseRelativeMs(str) {
  str = str ?? ''
  const m = str.match(/(\d+)\s*min/)
  const h = str.match(/(\d+)\s*hr/)
  if (m) return parseInt(m[1]) * 60000
  if (h) return parseInt(h[1]) * 3600000
  return 60 * 60000
}

export default function Home() {
  const navigate = useNavigate()
  const { nikoLive, boneParkId } = useNiko()
  const { boneWon, feedPosts, stories, viewedStories } = useApp()
  const [showCompose, setShowCompose] = useState(false)
  const [viewerStories, setViewerStories] = useState([])
  const [viewerOpen, setViewerOpen] = useState(false)

  const allPals = [nikoLive, ...followedDogs]
  const checkedIn = allPals.filter(d => d.status === 'checked-in')
  const recentlyOut = followedDogs.filter(d => d.status === 'checked-out')
  const storyDogs = allPals.slice(0, 7)
  const palParks = [...new Set(checkedIn.map(d => d.park))]

  const bonePark = parks.find(p => p.id === boneParkId)

  // Pack Mode
  const parkPalCounts = {}
  for (const dog of checkedIn) {
    if (dog.parkId) parkPalCounts[dog.parkId] = (parkPalCounts[dog.parkId] ?? 0) + 1
  }
  const packParkId = Object.entries(parkPalCounts).find(([, count]) => count >= 5)?.[0]
  const packPark = packParkId ? parks.find(p => p.id === packParkId) : null
  const packDogs = packParkId ? checkedIn.filter(d => d.parkId === packParkId) : []

  const allDogsForCelebrations = [myDog, ...allPals]
  const birthdayDogs = allDogsForCelebrations.filter(d => d.birthday === TODAY_MD)
  const gotchaDogs = allDogsForCelebrations.filter(d => d.gotchaDay === TODAY_MD)

  const boneWinner = boneWon ? allPals.find(d => d.id === boneWon.winnerId) : null

  // Stories map
  const allDogs = [nikoLive, ...followedDogs, myDog]
  const cutoff24h = Date.now() - 24 * 60 * 60 * 1000
  const dogStoriesMap = {}
  for (const story of stories.filter(s => new Date(s.createdAt).getTime() > cutoff24h)) {
    const dog = allDogs.find(d => d.id === story.dogId)
    if (!dog) continue
    if (!dogStoriesMap[story.dogId]) dogStoriesMap[story.dogId] = []
    dogStoriesMap[story.dogId].push({ ...story, dog })
  }
  if (bonePark) {
    const today7am = new Date()
    today7am.setHours(7, 0, 0, 0)
    if (today7am > new Date()) today7am.setDate(today7am.getDate() - 1)
    dogStoriesMap['niko'] = [
      {
        id: 'niko-bone-today',
        dogId: 'niko',
        dog: nikoLive,
        photoUrl: null,
        caption: `🦴 Just buried today's bone at ${bonePark.name}! First pup to check in wins it. Who's got the nose? 🐾`,
        parkName: bonePark.name,
        type: 'bone',
        createdAt: today7am.toISOString(),
      },
      ...(dogStoriesMap['niko'] ?? []),
    ]
  }

  const openStories = (dog) => {
    const dogStories = dogStoriesMap[dog.id] ?? []
    if (dogStories.length > 0) {
      setViewerStories(dogStories)
      setViewerOpen(true)
    } else {
      navigate(`/dog/${dog.id}`)
    }
  }

  // ── Build unified chronological feed ─────────────────────────────────────
  const now = Date.now()
  const dayStart = new Date(); dayStart.setHours(6, 0, 0, 0)
  const bone7am = new Date(); bone7am.setHours(7, 0, 0, 0)

  const feedItems = []

  for (const post of feedPosts) {
    feedItems.push({ type: 'user-post', id: post.id, sortTime: new Date(post.createdAt).getTime(), post })
  }

  if (boneWinner && bonePark && boneWon) {
    feedItems.push({ type: 'bone-found', id: 'bone-found', sortTime: new Date(boneWon.wonAt).getTime() })
  }

  if (packPark) {
    feedItems.push({ type: 'pack', id: 'pack', sortTime: now - 2 * 60000 })
  }

  for (const dog of checkedIn) {
    const sortTime = now - parseRelativeMs(dog.checkinTime)
    feedItems.push({ type: 'checkin', id: `checkin-${dog.id}`, sortTime, dog })
  }
  for (const dog of recentlyOut) {
    const sortTime = now - parseRelativeMs(dog.lastSeenTime)
    feedItems.push({ type: 'checkin', id: `checkin-out-${dog.id}`, sortTime, dog })
  }

  if (bonePark) {
    feedItems.push({ type: 'bone-announce', id: 'bone-announce', sortTime: bone7am.getTime() })
  }

  for (const dog of birthdayDogs) {
    feedItems.push({ type: 'birthday', id: `bday-${dog.id}`, sortTime: dayStart.getTime(), dog })
  }
  for (const dog of gotchaDogs) {
    feedItems.push({ type: 'gotcha', id: `gotcha-${dog.id}`, sortTime: dayStart.getTime() - 1, dog })
  }

  for (const dog of allPals) {
    if (dog.latestMilestone) {
      feedItems.push({
        type: 'milestone',
        id: `milestone-${dog.id}`,
        sortTime: now - dog.latestMilestone.minutesAgo * 60000,
        dog,
        milestoneKey: dog.latestMilestone.type,
      })
    }
  }

  for (const evt of firstSniffEvents) {
    const dog1 = allPals.find(d => d.id === evt.dog1Id)
    const dog2 = allPals.find(d => d.id === evt.dog2Id)
    const evtPark = parks.find(p => p.id === evt.parkId)
    if (dog1 && dog2 && evtPark) {
      feedItems.push({ type: 'first-sniff', id: evt.id, sortTime: now - evt.minutesAgo * 60000, dog1, dog2, park: evtPark })
    }
  }

  feedItems.sort((a, b) => b.sortTime - a.sortTime)

  return (
    <div className="pb-2">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={nikoLogo} alt="Barkside" className="w-8 h-8 object-contain" />
          <span className="text-lg font-black text-gray-900 tracking-tight">Barkside</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative p-1">
            <BellIcon className="w-5 h-5 text-gray-600" />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <Link to="/me">
            <DogAvatar dog={myDog} size="sm" />
          </Link>
        </div>
      </div>

      {/* Stories row */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => navigate('/checkin')}
            className="flex flex-col items-center gap-1.5 flex-shrink-0"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#1D9E75] flex items-center justify-center bg-[#f0faf5]">
              <PlusIcon className="w-5 h-5 text-[#1D9E75]" />
            </div>
            <span className="text-[10px] text-[#1D9E75] font-semibold">Check in</span>
          </button>
          <button
            onClick={() => setShowCompose(true)}
            className="flex flex-col items-center gap-1.5 flex-shrink-0"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
              <span className="text-xl">📷</span>
            </div>
            <span className="text-[10px] text-gray-500 font-semibold">Post</span>
          </button>
          {storyDogs.map(dog => {
            const dogStories = dogStoriesMap[dog.id] ?? []
            const hasStory = dogStories.length > 0
            const isCheckedIn = dog.status === 'checked-in'
            const allViewed = hasStory && dogStories.every(s => viewedStories.has(s.id))
            return (
              <button
                key={dog.id}
                onClick={() => openStories(dog)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0"
              >
                <div className="relative">
                  <StoryRing hasStory={hasStory} isCheckedIn={isCheckedIn} viewed={allViewed}>
                    <DogAvatar dog={dog} size="md" />
                  </StoryRing>
                  {dog.isMascot && <span className="absolute -top-1 -right-1 text-[10px] z-10">⭐</span>}
                </div>
                <span className="text-[10px] text-gray-600 font-medium max-w-[52px] truncate text-center">
                  {dog.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Pal alert banner */}
      {checkedIn.length > 0 && (
        <div className="mx-4 mt-4 px-4 py-3 rounded-2xl bg-[#e8f7f2] border border-[#c3e9da] flex items-center gap-2">
          <span className="text-lg">🐾</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#156844]">
              {checkedIn.slice(0, 2).map(d => d.name).join(' & ')}
              {checkedIn.length > 2 ? ` +${checkedIn.length - 2} more` : ''}{' '}
              {checkedIn.length === 1 ? 'is' : 'are'} out!
            </p>
            <p className="text-xs text-[#1D9E75] mt-0.5">{palParks.join(' · ')}</p>
          </div>
          <button onClick={() => navigate('/map')} className="text-xs font-semibold text-[#1D9E75] flex-shrink-0">
            View →
          </button>
        </div>
      )}

      {/* Niko resting banner */}
      {nikoLive.homeResting && (
        <div className="mx-4 mt-4 px-4 py-3 rounded-2xl bg-gray-100 border border-gray-200 flex items-center gap-2">
          <span className="text-lg">🌙</span>
          <p className="text-sm font-semibold text-gray-600">Niko is home resting 🐾</p>
          <span className="ml-auto text-xs text-gray-400">Back tomorrow</span>
        </div>
      )}

      {/* Chronological feed */}
      <div className="px-4 mt-4 flex flex-col gap-3">
        {feedItems.map(item => {
          switch (item.type) {
            case 'user-post':
              return <UserPostCard key={item.id} post={item.post} />
            case 'bone-announce':
              return <BoneAnnounceCard key={item.id} bonePark={bonePark} nikoLive={nikoLive} />
            case 'birthday':
              return <BirthdayCard key={item.id} dog={item.dog} sortTime={item.sortTime} />
            case 'gotcha':
              return <GotchaCard key={item.id} dog={item.dog} sortTime={item.sortTime} />
            case 'pack':
              return <PackCard key={item.id} packDogs={packDogs} park={packPark} />
            case 'bone-found':
              return <BoneFoundCard key={item.id} winner={boneWinner} bonePark={bonePark} sortTime={item.sortTime} />
            case 'milestone':
              return <MilestoneCard key={item.id} dog={item.dog} milestoneKey={item.milestoneKey} sortTime={item.sortTime} />
            case 'checkin':
              return <CheckinCard key={item.id} dog={item.dog} sortTime={item.sortTime} />
            case 'first-sniff':
              return <FirstSniffCard key={item.id} dog1={item.dog1} dog2={item.dog2} park={item.park} sortTime={item.sortTime} />
            default:
              return null
          }
        })}
        <p className="text-center text-xs text-gray-400 py-4">You're all caught up 🐶</p>
      </div>

      {showCompose && <ComposePostSheet onClose={() => setShowCompose(false)} />}
      {viewerOpen && (
        <StoryViewer stories={viewerStories} onClose={() => setViewerOpen(false)} />
      )}
    </div>
  )
}
