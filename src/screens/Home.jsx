import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import BarkButton from '../components/BarkButton'
import ComposePostSheet from '../components/ComposePostSheet'
import StoryViewer from '../components/StoryViewer'
import SeasonDecorations from '../components/SeasonDecorations'
import nikoLogo from '../niko-logo.png'
import { BellIcon, MessageIcon, PlusIcon } from '../components/Icons'
import { followedDogs, myDog, vibeConfig, parks, milestoneTypes, getDailyHint, firstSniffEvents } from '../data/sample'
import { sampleNotifications } from '../data/notifications'
import { formatPlaydate } from '../components/PlaydateModal'
import { useNiko } from '../context/NikoContext'
import { useApp } from '../context/AppContext'
import { useSeason } from '../context/SeasonContext'
import { isFireworksDay, isNewYearsEveAfternoon, isNewYearsDay, isFourthOfJuly, isNewYearsEve, getFriendshipTier } from '../utils/season'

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

// ── Zoomie button ─────────────────────────────────────────────────────────────
function ZoomieButton({ dogId }) {
  const { zoomieState, addZoomie } = useApp()
  const [bouncing, setBouncing] = useState(false)
  const count = zoomieState[dogId] ?? 0

  const handleZoomie = () => {
    addZoomie(dogId)
    setBouncing(true)
    setTimeout(() => setBouncing(false), 350)
  }

  return (
    <button
      onClick={handleZoomie}
      className="flex items-center gap-1 text-sm font-medium text-purple-400 hover:text-purple-500 transition-colors"
    >
      <span className={bouncing ? 'animate-woof-pop' : ''}>🌀</span>
      <span className="text-xs">{count > 0 ? count : 'Zoomies!'}</span>
    </button>
  )
}

// ── Check-in card ─────────────────────────────────────────────────────────────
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
              {dog.moodStatus && (
                <p className="text-[11px] text-purple-400 italic mt-0.5">{dog.name} is... {dog.moodStatus}</p>
              )}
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
          <ZoomieButton dogId={dog.id} />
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

// ── Bone of the Day — standard amber card ─────────────────────────────────────
function BoneAnnounceCard({ bonePark, nikoLive, theme }) {
  const boneName = theme.boneName ?? 'Bone of the Day'
  const boneEmoji = theme.boneEmoji ?? '🦴'
  const gradient = theme.gradientBone ?? 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)'
  const hint = getDailyHint(bonePark)
  const hintText = theme.hintPrefix ? `${theme.hintPrefix} "${hint}"` : hint ? `"${hint}"` : null

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: gradient }} className="px-4 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">{boneEmoji} {boneName}</span>
          <span className="ml-auto text-[11px] text-white/50">This morning</span>
        </div>
        <p className="text-white/70 text-xs font-bold uppercase tracking-wide mb-1">Today's {boneName.toLowerCase()} is buried at</p>
        <p className="text-white font-black text-2xl leading-tight drop-shadow">{bonePark.name}</p>
        <p className="text-white/80 text-sm mt-1.5">First pup to check in wins it 🐾</p>
        {hintText && (
          <p className="text-white/60 text-xs mt-2 leading-snug italic">{hintText}</p>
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
          style={{ background: theme.accentColor ?? '#d97706' }}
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

// ── Golden Bone — extra special sparkle card ──────────────────────────────────
function GoldenBoneCard({ bonePark, nikoLive }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-lg">
      <div style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 30%, #d97706 60%, #92400e 100%)' }} className="px-4 pt-4 pb-5 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.25) 0%, transparent 60%)' }} />
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black text-amber-900/70 uppercase tracking-widest">🏅 Golden Bone — First Saturday!</span>
        </div>
        <div className="animate-golden-sparkle inline-block mb-2 text-4xl">🏅</div>
        <p className="text-amber-950/60 text-xs font-bold uppercase tracking-wide mb-1">This month's Golden Bone is at</p>
        <p className="text-white font-black text-2xl leading-tight drop-shadow">{bonePark.name}</p>
        <p className="text-amber-100 text-sm mt-1.5 font-semibold">First pup wins the rare Golden Nose 🏅 badge!</p>
        <div className="mt-3 flex items-center gap-2 bg-amber-900/20 rounded-xl px-3 py-2">
          <span className="text-amber-200 text-xs font-bold">✨ Ultra-rare · Shown forever on your profile</span>
        </div>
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
            {' '}buried something GOLDEN today 🏅
          </p>
        </div>
        <Link to="/map" className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-amber-500 active:scale-95 transition-all">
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

// ── Double Bone Tuesday second bone card ──────────────────────────────────────
function SecondBoneCard({ bonePark, nikoLive }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #92400e 100%)' }} className="px-4 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black text-amber-900/60 uppercase tracking-widest">🦴🦴 Double Bone Tuesday — Bone #2</span>
        </div>
        <p className="text-amber-950/60 text-xs font-bold uppercase tracking-wide mb-1">Second bone buried at</p>
        <p className="text-white font-black text-2xl leading-tight drop-shadow">{bonePark.name}</p>
        <p className="text-amber-100/80 text-sm mt-1.5">Different winner — different park! 🐾</p>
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
            {' '}It's Double Bone Tuesday! Two parks, two winners 🦴🦴
          </p>
        </div>
        <Link to="/map" className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-amber-600 active:scale-95 transition-all">
          🗺 Map
        </Link>
      </div>
    </div>
  )
}

// ── Fireworks Safety post ─────────────────────────────────────────────────────
function FireworksSafetyCard() {
  const isJuly4 = TODAY_MD === '07-04'
  const title = isJuly4 ? '🎆 July 4th Fireworks Safety' : '🎆 New Year\'s Eve Fireworks Safety'
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 50%, #172554 100%)' }} className="px-4 pt-4 pb-5">
        <p className="text-[10px] font-black text-blue-300/70 uppercase tracking-widest mb-2">🐾 Barkside Safety Alert</p>
        <p className="text-white font-black text-lg leading-tight">{title}</p>
        <p className="text-blue-200 text-xs mt-2">Keep your pup safe and calm tonight:</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {[
            '🎵 Play white noise or calming music',
            '👕 Try a Thundershirt or snug wrap',
            '🏡 Create a safe cozy space indoors',
            '🧊 Frozen treats help with anxiety',
            '🆔 Make sure ID tags are current',
          ].map(tip => (
            <p key={tip} className="text-blue-100 text-xs leading-relaxed">{tip}</p>
          ))}
        </div>
      </div>
      <div className="bg-white px-4 py-3">
        <p className="text-xs text-gray-500 text-center">Wishing all Barkside pups a calm & safe night 🐾</p>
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

// ── Pack Mode card ────────────────────────────────────────────────────────────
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

// ── Birthday card ─────────────────────────────────────────────────────────────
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

// ── Gotcha Day card ───────────────────────────────────────────────────────────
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

// ── Milestone card ────────────────────────────────────────────────────────────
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

// ── First Sniff card ──────────────────────────────────────────────────────────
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

// ── User post card ────────────────────────────────────────────────────────────
function UserPostCard({ post }) {
  const { myDogLive } = useApp()
  const activeDog = myDogLive ?? myDog
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {post.photoUrl && (
        <img src={post.photoUrl} alt="" className="w-full aspect-[4/3] object-cover" />
      )}
      <div className="p-4 pb-2">
        <div className="flex items-start gap-3">
          <Link to={`/dog/${activeDog.id}`} className="flex-shrink-0">
            <DogAvatar dog={activeDog} size="md" showStatus />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <Link to={`/dog/${activeDog.id}`} className="font-bold text-gray-900 hover:text-[#1D9E75] transition-colors">
                {activeDog.name}
              </Link>
              <span className="text-[11px] text-gray-400 flex-shrink-0">
                {timeAgo(new Date(post.createdAt).getTime())}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{activeDog.breed} · {activeDog.age}yr</p>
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

// ── Friends for Life celebration card ────────────────────────────────────────
function FriendsForLifeCard({ dog1, dog2, count, firstDate, tier }) {
  const isLegendary = tier?.tier === 'legendary-bond'
  const gradient = isLegendary
    ? 'linear-gradient(135deg, #d4af37 0%, #b8860b 40%, #8B6914 100%)'
    : 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)'
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: gradient }} className="px-4 pt-4 pb-5">
        {isLegendary && (
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black text-amber-900/70 uppercase tracking-widest">👑 LEGENDARY BOND UNLOCKED</span>
          </div>
        )}
        <div className="flex items-center justify-center gap-4 mb-3">
          <div className="flex flex-col items-center gap-1.5">
            <div className="rounded-full p-0.5 bg-white/30"><div className="rounded-full bg-white p-0.5"><DogAvatar dog={dog1} size="md" /></div></div>
            <span className="text-[11px] font-black text-white">{dog1.name}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-3xl leading-none">{tier?.emoji ?? '💛'}</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="rounded-full p-0.5 bg-white/30"><div className="rounded-full bg-white p-0.5"><DogAvatar dog={dog2} size="md" /></div></div>
            <span className="text-[11px] font-black text-white">{dog2.name}</span>
          </div>
        </div>
        <p className="text-white font-black text-xl leading-tight text-center drop-shadow">
          {tier?.label ?? 'Friends for Life'}!
        </p>
        <p className="text-white/80 text-sm text-center mt-1">
          They've shared <span className="font-black">{count}</span> park days together 🐾
        </p>
        {firstDate && (
          <p className="text-white/60 text-xs text-center mt-1">
            Friends since {new Date(firstDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        )}
        {isLegendary && (
          <p className="text-amber-100 text-xs text-center mt-2 font-semibold italic">
            "Denver has never seen a friendship like this. We are not crying. You are crying. 🐾💛"
          </p>
        )}
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        <BarkButton dogId={`ffl-${dog1.id}-${dog2.id}`} baseCount={0} />
        <p className="text-xs font-semibold text-amber-600 ml-1">Celebrate this friendship! 💛</p>
      </div>
    </div>
  )
}

// ── Niko special seasonal post ────────────────────────────────────────────────
function NikoSpecialPostCard({ text, gradient, label, nikoLive }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <div style={{ background: gradient }} className="px-4 pt-4 pb-5">
        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-2">⭐ Niko's Post</p>
        <p className="text-white font-bold text-sm leading-relaxed">{text}</p>
      </div>
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        <Link to="/dog/niko"><DogAvatar dog={nikoLive} size="sm" showStatus /></Link>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-700"><Link to="/dog/niko" className="font-bold">Niko</Link> · {label}</p>
        </div>
        <BarkButton dogId="niko-special" baseCount={47} />
      </div>
    </div>
  )
}

function parseRelativeMs(str) {
  str = str ?? ''
  const m = str.match(/(\d+)\s*min/)
  const h = str.match(/(\d+)\s*hr/)
  if (m) return parseInt(m[1]) * 60000
  if (h) return parseInt(h[1]) * 3600000
  return 60 * 60000
}

// ── July 4th one-shot fireworks burst ────────────────────────────────────────

const FW_POSITIONS = [
  { left: '18%', top: '12%', colors: ['#ef4444', '#fca5a5'], delay: 0 },
  { left: '76%', top: '8%',  colors: ['#f1f5f9', '#bfdbfe'], delay: 550 },
  { left: '48%', top: '25%', colors: ['#3b82f6', '#93c5fd'], delay: 1050 },
  { left: '84%', top: '18%', colors: ['#ef4444', '#fde047'], delay: 1550 },
]
const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]

function FireworkBurst({ left, top, colors, delay }) {
  const sparks = SPARK_ANGLES.map(deg => {
    const rad = deg * Math.PI / 180
    return { ex: Math.round(Math.cos(rad) * 52), ey: Math.round(Math.sin(rad) * 52) }
  })
  return (
    <div style={{ position: 'absolute', left, top, width: 0, height: 0 }}>
      <div style={{
        position: 'absolute', width: 18, height: 18, borderRadius: '50%',
        background: `radial-gradient(circle, #fff 0%, ${colors[0]} 55%, transparent 100%)`,
        boxShadow: `0 0 22px 8px ${colors[0]}90`,
        animation: `fw-core 0.9s ease-out ${delay}ms both`,
      }} />
      {sparks.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', width: 5, height: 5, borderRadius: '50%',
          background: colors[i % colors.length],
          boxShadow: `0 0 4px 1px ${colors[i % colors.length]}`,
          '--ex': `${s.ex}px`, '--ey': `${s.ey}px`,
          animation: `fw-spark 1.3s ease-out ${delay}ms both`,
        }} />
      ))}
    </div>
  )
}

function July4FireworksBurst() {
  const started = useRef(false)
  const [show, setShow] = useState(true)

  useEffect(() => {
    if (started.current) {
      // StrictMode second-mount: ref survives, just restart the hide timer
      const t = setTimeout(() => setShow(false), 3200)
      return () => clearTimeout(t)
    }
    started.current = true
    if (sessionStorage.getItem('july4-burst')) {
      setShow(false)
      return
    }
    sessionStorage.setItem('july4-burst', '1')
    const t = setTimeout(() => setShow(false), 3200)
    return () => clearTimeout(t)
  }, [])

  if (!show) return null
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 200 }}>
      {FW_POSITIONS.map((fw, i) => <FireworkBurst key={i} {...fw} />)}
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { nikoLive, boneParkId, isGoldenBone, isDoubleBone, secondBoneParkId } = useNiko()
  const { boneWon, feedPosts, stories, viewedStories, coCheckins, getFriendsForLife, notifReadIds, playdates, myDogLive } = useApp()
  const activeDog = myDogLive ?? myDog
  const { theme, activeThemeKey } = useSeason()
  const [showCompose, setShowCompose] = useState(false)
  const [viewerStories, setViewerStories] = useState([])
  const [viewerOpen, setViewerOpen] = useState(false)
  const [nyeCountdown, setNyeCountdown] = useState(null)

  useEffect(() => {
    if (!isNewYearsEveAfternoon()) return
    function tick() {
      const now = new Date()
      const midnight = new Date(now.getFullYear() + 1, 0, 1)
      const diff = midnight - now
      if (diff <= 0) { setNyeCountdown('🎆 Happy New Year!'); return }
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setNyeCountdown(`${h}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const allPals = [nikoLive, ...followedDogs]
  // Include my dog in checked-in list when I'm at a park
  const checkedIn = [
    ...allPals.filter(d => d.status === 'checked-in'),
    ...(activeDog.status === 'checked-in' ? [activeDog] : []),
  ]
  const recentlyOut = followedDogs.filter(d => d.status === 'checked-out')
  const storyDogs = allPals.slice(0, 7)
  const palParks = [...new Set(checkedIn.map(d => d.park))]

  const bonePark = parks.find(p => p.id === boneParkId)
  const secondBonePark = secondBoneParkId ? parks.find(p => p.id === secondBoneParkId) : null

  const parkPalCounts = {}
  for (const dog of checkedIn) {
    if (dog.parkId) parkPalCounts[dog.parkId] = (parkPalCounts[dog.parkId] ?? 0) + 1
  }
  const packParkId = Object.entries(parkPalCounts).find(([, count]) => count >= 5)?.[0]
  const packPark = packParkId ? parks.find(p => p.id === packParkId) : null
  const packDogs = packParkId ? checkedIn.filter(d => d.parkId === packParkId) : []

  const allDogsForCelebrations = [activeDog, ...allPals]
  const birthdayDogs = allDogsForCelebrations.filter(d => d.birthday === TODAY_MD)
  const gotchaDogs = allDogsForCelebrations.filter(d => d.gotchaDay === TODAY_MD)

  const boneWinner = boneWon ? allPals.find(d => d.id === boneWon.winnerId) : null

  const allDogs = [nikoLive, ...followedDogs, activeDog]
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
        caption: `${theme.boneEmoji} Just buried today's ${theme.boneName.toLowerCase()} at ${bonePark.name}! First pup to check in wins it. Who's got the nose? 🐾`,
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
    // Golden bone takes priority over normal bone announce
    if (isGoldenBone) {
      feedItems.push({ type: 'golden-bone', id: 'golden-bone', sortTime: bone7am.getTime() + 1000 })
    } else {
      feedItems.push({ type: 'bone-announce', id: 'bone-announce', sortTime: bone7am.getTime() })
    }
    if (isDoubleBone && secondBonePark) {
      feedItems.push({ type: 'second-bone', id: 'second-bone', sortTime: bone7am.getTime() - 1000 })
    }
  }

  if (isFireworksDay()) {
    feedItems.push({ type: 'fireworks-safety', id: 'fireworks-safety', sortTime: dayStart.getTime() + 2000 })
  }

  // NYE special Niko post
  if (isNewYearsEve()) {
    feedItems.push({ type: 'niko-nye', id: 'niko-nye', sortTime: bone7am.getTime() - 500 })
  }

  // NY Day special Niko post
  if (isNewYearsDay()) {
    feedItems.push({ type: 'niko-nyd', id: 'niko-nyd', sortTime: bone7am.getTime() - 500 })
  }

  // Friends for Life celebration posts (pre-seeded demo data)
  const allDogsMap = {}
  for (const d of [nikoLive, ...followedDogs, activeDog]) allDogsMap[d.id] = d
  const shownFFL = new Set()
  for (const [key, data] of Object.entries(coCheckins)) {
    const tier = getFriendshipTier(data.count)
    if (!tier) continue
    const [id1, id2] = key.split('-')
    const dog1 = allDogsMap[id1]; const dog2 = allDogsMap[id2]
    if (!dog1 || !dog2) continue
    const fflKey = `ffl-${key}`
    if (shownFFL.has(fflKey)) continue
    shownFFL.add(fflKey)
    feedItems.push({ type: 'friends-for-life', id: fflKey, sortTime: dayStart.getTime() - 3000, dog1, dog2, count: data.count, firstDate: data.firstDate, tier })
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

  const isChristmas = activeThemeKey === 'christmas'
  const isNYE = activeThemeKey === 'nye'
  const isNYD = activeThemeKey === 'new-years-day'
  const isJuly4 = activeThemeKey === 'fourth-of-july'
  const hasUnread = sampleNotifications.some(n => !notifReadIds.has(n.id))
  const accentColor = theme.accentColor ?? '#1D9E75'
  const headerBg = isChristmas ? 'bg-red-900' : isNYE ? 'bg-yellow-950' : isJuly4 ? 'bg-blue-950' : 'bg-white'
  const headerText = (isChristmas || isNYE || isJuly4) ? 'text-white' : 'text-gray-900'

  return (
    <div className="pb-2 relative">
      <SeasonDecorations />
      {isJuly4 && <July4FireworksBurst />}

      {/* Top bar */}
      <div className={`sticky top-0 z-10 border-b border-gray-100 px-4 py-3 flex items-center justify-between relative overflow-hidden ${headerBg}`}>
        {isJuly4 && (
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {['★','✦','★','✦','★','★','✦','★','✦','★','★','✦'].map((s, i) => (
              <span key={i} className="absolute text-white" style={{
                left: `${(i * 8 + 2) % 96}%`, top: `${(i * 7 + 8) % 82}%`,
                fontSize: `${6 + (i % 3) * 2}px`, opacity: 0.18,
                animation: `season-twinkle ${2.5 + i * 0.35}s ease-in-out ${i * 0.22}s infinite`,
              }}>{s}</span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2">
          <img src={nikoLogo} alt="Barkside" className="w-8 h-8 object-contain" />
          <span className={`text-lg font-black tracking-tight ${headerText}`}>
            {isChristmas ? '🎄 Barkside' : isNYE ? '🥂 Barkside' : isNYD ? '🎆 Barkside' : 'Barkside'}
          </span>
          {nyeCountdown && (
            <span className="text-xs font-black text-yellow-300 animate-nye-shimmer ml-1">
              ⏰ {nyeCountdown}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link to="/notifications" className="relative p-1">
            <BellIcon className={`w-5 h-5 ${isChristmas ? 'text-red-200' : isNYE ? 'text-yellow-200' : (isJuly4 || isNYD) ? 'text-white' : 'text-gray-600'}`} />
            {hasUnread && <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />}
          </Link>
          <Link to="/me">
            <DogAvatar dog={activeDog} size="sm" showStatus />
          </Link>
        </div>
      </div>

      {/* Seasonal banner */}
      {theme.bannerText && (
        <div className={`px-4 py-2 ${theme.bannerBg ?? 'bg-gray-900'}`}>
          <p className={`text-xs font-semibold leading-snug ${theme.bannerText2 ?? 'text-white'}`}>{theme.bannerText}</p>
        </div>
      )}

      {/* Stories row */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => navigate('/checkin')}
            className="flex flex-col items-center gap-1.5 flex-shrink-0"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed flex items-center justify-center"
              style={{ borderColor: accentColor, background: `${accentColor}15` }}>
              <PlusIcon className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            <span className="text-[10px] font-semibold" style={{ color: accentColor }}>Check in</span>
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

      {/* Pal check-in alert */}
      {checkedIn.length > 0 && (
        <div className="mx-4 mt-4 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-gray-50">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <p className="text-xs font-black text-gray-800">
                {checkedIn.length} pal{checkedIn.length !== 1 ? 's' : ''} at parks right now
              </p>
            </div>
            <Link to="/pals" className="text-xs font-bold" style={{ color: accentColor }}>See all →</Link>
          </div>
          <div className="px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
            {checkedIn.map(dog => (
              <Link key={dog.id} to={`/dog/${dog.id}`} className="flex-shrink-0 flex flex-col items-center gap-1 active:opacity-70">
                <div className="relative">
                  <DogAvatar dog={dog} size="sm" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />
                </div>
                <span className="text-[9px] text-gray-600 font-semibold max-w-[40px] truncate text-center">{dog.name}</span>
                <span className="text-[8px] text-gray-400 max-w-[40px] truncate text-center">{dog.park?.replace(' Dog Park','').replace(' State Park','')}</span>
              </Link>
            ))}
            <Link to="/map" className="flex-shrink-0 flex flex-col items-center gap-1 justify-center w-10">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-base">🗺️</div>
              <span className="text-[9px] text-gray-500 font-semibold">Map</span>
            </Link>
          </div>
        </div>
      )}

      {/* Upcoming playdate card */}
      {(() => {
        const now = new Date()
        const next = (playdates ?? [])
          .filter(pd => pd.status !== 'declined' && new Date(`${pd.date}T23:59:00`) >= now)
          .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))[0]
        if (!next) return null
        const allDogsList = [activeDog, nikoLive, ...followedDogs]
        const otherDogId = next.fromDogId === activeDog.id ? next.toDogId : next.fromDogId
        const otherDog = allDogsList.find(d => d.id === otherDogId)
        const park = parks.find(p => p.id === next.parkId)
        if (!otherDog || !park) return null
        const isIncoming = next.toDogId === activeDog.id && next.status === 'pending'
        return (
          <Link to="/playdates" className="mx-4 mt-3 flex items-center gap-3 bg-white rounded-2xl border border-emerald-100 px-4 py-3 shadow-sm active:opacity-80">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl flex-shrink-0">📅</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black text-gray-900">
                {isIncoming ? `${otherDog.name} invited you!` : `Playdate with ${otherDog.name}`}
              </p>
              <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                {park.name} · {formatPlaydate(next.date, next.time)}
              </p>
            </div>
            {isIncoming && (
              <span className="flex-shrink-0 text-[10px] font-black px-2 py-1 rounded-full bg-amber-100 text-amber-700">Respond →</span>
            )}
          </Link>
        )
      })()}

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
              return <BoneAnnounceCard key={item.id} bonePark={bonePark} nikoLive={nikoLive} theme={theme} />
            case 'golden-bone':
              return <GoldenBoneCard key={item.id} bonePark={bonePark} nikoLive={nikoLive} />
            case 'second-bone':
              return <SecondBoneCard key={item.id} bonePark={secondBonePark} nikoLive={nikoLive} />
            case 'fireworks-safety':
              return <FireworksSafetyCard key={item.id} />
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
            case 'friends-for-life':
              return <FriendsForLifeCard key={item.id} dog1={item.dog1} dog2={item.dog2} count={item.count} firstDate={item.firstDate} tier={item.tier} />
            case 'niko-nye':
              return <NikoSpecialPostCard key={item.id} nikoLive={nikoLive}
                text={`Last bone of the year Denver! 🦴🥂 Make it count — see you on the other side! Stay safe tonight, keep your pups calm, and let's ring in the new year right. 🐾`}
                gradient="linear-gradient(135deg, #d4af37 0%, #b8860b 50%, #78350f 100%)"
                label="New Year's Eve 🥂" />
            case 'niko-nyd':
              return <NikoSpecialPostCard key={item.id} nikoLive={nikoLive}
                text={`HAPPY NEW YEAR DENVER!! 🎆🐾 First bone of ${new Date().getFullYear()} is hidden and waiting... who's making it their resolution to find it?! Let's make this the best year yet for Denver pups. 🏔️💛`}
                gradient="linear-gradient(135deg, #d4af37 0%, #ffd700 50%, #b8860b 100%)"
                label={`New Year's Day ${new Date().getFullYear()} 🎆`} />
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
