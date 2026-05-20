import { useRef } from 'react'
import { useApp } from '../context/AppContext'
import { getWrappedTitle } from '../utils/season'
import { parks } from '../data/sample'

function StatBlock({ emoji, label, value, sub, accent = '#1D9E75' }) {
  return (
    <div className="rounded-2xl p-3 flex items-center gap-3"
      style={{ background: `${accent}18`, border: `1.5px solid ${accent}30` }}>
      <span className="text-2xl">{emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white/60 font-medium leading-tight">{label}</p>
        <p className="text-base font-black text-white leading-tight">{value}</p>
        {sub && <p className="text-[10px] text-white/50 leading-tight mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function BarksideWrapped({ dog, year, onClose }) {
  const { zoomieState, boneStreaks, holidayBadgesEarned, coCheckins, getFriendsForLife } = useApp()
  const cardRef = useRef(null)

  const yr = year ?? new Date().getFullYear() - 1
  const displayYear = yr

  // Compute stats — use real data where available, fallback to dog.stats
  const zoomies = zoomieState[dog.id] ?? 0
  const streak = boneStreaks[dog.id] ?? { current: 0, best: 0 }
  const holidayBadges = holidayBadgesEarned[dog.id] ?? []
  const friends = getFriendsForLife(dog.id)
  const topFriendCount = friends[0]?.count ?? 0

  // Derive best friend name from coCheckins
  const topFriendId = friends[0]?.otherId ?? null

  // Most visited park from hangouts
  const topHangout = dog.hangouts?.[0]
  const topPark = topHangout ? parks.find(p => p.name === topHangout.park || p.id === topHangout?.parkId) : null
  const topParkName = topPark?.name ?? topHangout?.park ?? 'Denver Parks'

  const visits = dog.stats?.visits ?? 0
  const palMatches = dog.stats?.palMatches ?? 0

  const stats = {
    visits,
    parks: dog.hangouts?.length ?? 1,
    zoomies,
    boneFinds: streak.best,
    pals: palMatches,
    barks: dog.barks ?? 0,
  }

  const title = getWrappedTitle(dog, stats)

  // Gradient uses profile accent or default
  const grad = dog.color
    ? `linear-gradient(160deg, ${dog.color}dd 0%, #0f0c29 60%, #1a0a2e 100%)`
    : 'linear-gradient(160deg, #0f0c29 0%, #1a0a2e 60%, #0d1b2a 100%)'

  const handleShare = async () => {
    const text = `${dog.name}'s ${displayYear} Barkside Wrapped 🐾\n"${title}"\n${visits} park visits · ${zoomies} zoomies · ${friends.length} Friends for Life 💛\n#Barkside #DogPark #Denver`
    if (navigator.share) {
      try { await navigator.share({ title: `${dog.name}'s ${displayYear} Barkside Wrapped`, text }) } catch { /* cancelled */ }
    } else {
      navigator.clipboard?.writeText(text)
      alert('Copied to clipboard!')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 overflow-y-auto">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div ref={cardRef} className="relative rounded-3xl overflow-hidden shadow-2xl"
          style={{ background: grad, minHeight: '580px' }}>

          {/* Gold shimmer top bar */}
          <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #d4af37, #ffd700, #c0c0c0, #ffd700, #d4af37)' }} />

          {/* Niko watermark */}
          <div className="absolute top-4 right-4 opacity-10 text-5xl select-none">🐾</div>

          <div className="px-5 pt-5 pb-6">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black tracking-widest uppercase text-white/40">Barkside</span>
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-[10px] font-black tracking-widest uppercase text-white/40">{displayYear}</span>
            </div>
            <h1 className="text-xl font-black text-white leading-tight mb-0.5">
              {dog.name}'s Wrapped 🐾
            </h1>
            <p className="text-sm font-bold mb-4" style={{ color: '#d4af37' }}>"{ title }"</p>

            {/* Dog avatar */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg border-2 border-white/20 flex-shrink-0"
                style={{ background: dog.color ?? '#1D9E75' }}>
                {dog.name[0]}
              </div>
              <div>
                <p className="font-black text-white text-base">{dog.name}</p>
                <p className="text-xs text-white/50">{dog.breed} · {dog.age}yr</p>
                <p className="text-[10px] text-white/40 mt-0.5">Denver, Colorado 🏔️</p>
              </div>
            </div>

            {/* Stats grid */}
            <div className="flex flex-col gap-2 mb-4">
              <StatBlock emoji="🌳" label="Park Visits" value={visits} sub={`across ${stats.parks} parks`} accent="#1D9E75" />
              <StatBlock emoji="🏆" label="Most Visited" value={topParkName} sub={topHangout?.frequency ?? 'Regular'} accent="#d97706" />
              {zoomies > 0 && <StatBlock emoji="🌀" label="Zoomie Reactions" value={`${zoomies.toLocaleString()} zoomies`} sub="so much energy" accent="#7c3aed" />}
              {streak.best > 0 && <StatBlock emoji="🦴" label="Best Bone Streak" value={`${streak.best} days`} sub="bone hunting streak" accent="#d97706" />}
              {palMatches > 0 && <StatBlock emoji="🐾" label="Pal Matches" value={palMatches} sub="new park friends made" accent="#0284c7" />}
              {topFriendCount > 0 && topFriendId && (
                <StatBlock emoji="💛" label="Best Park Friend" value={`${topFriendCount} shared days`} sub="Friends for Life 💛" accent="#d4af37" />
              )}
              {holidayBadges.length > 0 && (
                <StatBlock emoji="🎉" label="Holiday Check-ins" value={`${holidayBadges.length} holiday${holidayBadges.length === 1 ? '' : 's'}`} sub={holidayBadges.map(b => b).join(' · ')} accent="#ec4899" />
              )}
            </div>

            {/* First milestone highlight */}
            {dog.milestones?.length > 0 && (
              <div className="rounded-2xl p-3 mb-4" style={{ background: 'rgba(255,215,0,0.08)', border: '1.5px solid rgba(212,175,55,0.3)' }}>
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Proudest Moment</p>
                <p className="text-sm font-bold text-white">
                  {dog.milestones[dog.milestones.length - 1] === 'first-visit' ? "First park visit ever 🐾" :
                   dog.milestones.includes('100-visits') ? "Hit 100 park visits 🏆" :
                   dog.milestones.includes('bone-digger') ? "Found the Bone of the Day 🦴" :
                   "Made amazing memories in Denver 🏔️"}
                </p>
              </div>
            )}

            {/* Niko signature */}
            <div className="border-t border-white/10 pt-3 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#0369a1] flex items-center justify-center text-xs font-black text-white flex-shrink-0">N</div>
              <p className="text-[11px] text-white/50 italic leading-tight">
                See you on the trails in {displayYear + 1} 🐾 — Niko
              </p>
            </div>
          </div>

          {/* Bottom gold bar */}
          <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #d4af37, #ffd700, #c0c0c0, #ffd700, #d4af37)' }} />
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-4">
          <button onClick={handleShare}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #d4af37, #b8860b)' }}>
            📤 Share
          </button>
          <button onClick={onClose}
            className="flex-1 py-3 rounded-2xl font-bold text-sm bg-white/10 text-white border border-white/20 active:scale-95 transition-transform">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
