import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import { SearchIcon } from '../components/Icons'
import { followedDogs, suggestedDogs, myDog, vibeConfig } from '../data/sample'
import { useNiko } from '../context/NikoContext'
import { useApp } from '../context/AppContext'

const filterTabs = ['All pals', 'At park now', 'Out today']

const statusOrder = { 'checked-in': 0, 'checked-out': 1, 'not-out': 2 }

function StatusDot({ status }) {
  if (status === 'checked-in') return <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
  if (status === 'checked-out') return <span className="w-2.5 h-2.5 rounded-full bg-amber-400 flex-shrink-0" />
  return <span className="w-2.5 h-2.5 rounded-full bg-gray-300 flex-shrink-0" />
}

function DogRow({ dog }) {
  const vibe = dog.vibe ? vibeConfig[dog.vibe] : null
  const notOutLabel = dog.homeResting ? 'Home resting 🐾' : 'Not out today'

  return (
    <Link to={`/dog/${dog.id}`} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 active:bg-gray-50 -mx-4 px-4 transition-colors">
      <div className="relative">
        <DogAvatar dog={dog} size="md" showStatus />
        {dog.isMascot && (
          <span className="absolute -top-1 -right-1 text-[10px]">⭐</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 text-sm">{dog.name}</span>
          <StatusDot status={dog.status} />
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">
          {dog.breed} · {dog.age}yr
          {dog.status === 'checked-in' && ` · ${dog.park}`}
          {dog.status === 'checked-out' && ` · Was at ${dog.lastSeen}`}
          {dog.status === 'not-out' && ` · ${notOutLabel}`}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        {dog.status === 'checked-in' && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e8f7f2] text-[#1D9E75] border border-[#c3e9da]">
            At park
          </span>
        )}
        {dog.status === 'checked-out' && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            {dog.lastSeenTime}
          </span>
        )}
        {vibe && (
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${vibeConfig[dog.vibe].bg} ${vibeConfig[dog.vibe].text}`}>
            {vibeConfig[dog.vibe].emoji}
          </span>
        )}
      </div>
    </Link>
  )
}

function SuggestedDogRow({ dog, followed, onFollow }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
      <DogAvatar dog={dog} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 text-sm">{dog.name}</p>
        <p className="text-xs text-gray-500 mt-0.5">{dog.breed} · {dog.age}yr</p>
        <p className="text-xs text-[#1D9E75] mt-0.5">{dog.mutual} mutual pals</p>
      </div>
      <button
        onClick={() => onFollow(dog.id)}
        className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border-2 transition-all active:scale-95 ${
          followed
            ? 'border-[#1D9E75] text-[#1D9E75] bg-white'
            : 'bg-[#1D9E75] text-white border-[#1D9E75]'
        }`}
      >
        {followed ? '✓ Following' : 'Follow'}
      </button>
    </div>
  )
}

export default function Pals() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('All pals')
  const [search, setSearch] = useState('')
  const [followedSuggested, setFollowedSuggested] = useState({})
  const { nikoLive } = useNiko()
  const { playdates, myDogLive } = useApp()
  const activeDog = myDogLive

  const pendingPlaydates = (playdates ?? []).filter(pd =>
    pd.status === 'pending' && pd.toDogId === myDog.id && new Date(`${pd.date}T23:59:00`) >= new Date()
  ).length

  const toggleFollow = (id) =>
    setFollowedSuggested(prev => ({ ...prev, [id]: !prev[id] }))

  // Niko always first, rest sorted by status
  const sortedRest = [...followedDogs].sort(
    (a, b) => (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3)
  )
  const allPals = [nikoLive, ...sortedRest]

  const filtered = allPals.filter(dog => {
    const matchesSearch = dog.name.toLowerCase().includes(search.toLowerCase()) ||
      dog.breed.toLowerCase().includes(search.toLowerCase())
    if (!matchesSearch) return false
    if (activeTab === 'At park now') return dog.status === 'checked-in'
    if (activeTab === 'Out today') return dog.status === 'checked-in' || dog.status === 'checked-out'
    return true
  })

  const myDogIsOut = activeDog?.status === 'checked-in'
  const atParkCount = allPals.filter(d => d.status === 'checked-in').length + (myDogIsOut ? 1 : 0)
  const totalFollowing = followedDogs.length + 1 // +1 for Niko

  return (
    <div className="bg-gray-50 min-h-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-black text-gray-900">{myDog.name}'s pals</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/playdates')}
              className="relative flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl active:scale-95 transition-transform"
            >
              📅 Playdates
              {pendingPlaydates > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-amber-400 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                  {pendingPlaydates}
                </span>
              )}
            </button>
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              {totalFollowing} following
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search pals..."
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30 transition"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mt-3">
          {filterTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-[#1D9E75] text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {tab === 'At park now' ? `At park (${atParkCount})` : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Dog list */}
      <div className="bg-white mx-4 mt-4 px-4 rounded-2xl shadow-sm border border-gray-100">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-gray-400">
            <p className="text-3xl mb-2">🐾</p>
            <p className="text-sm font-medium">No pals match this filter</p>
          </div>
        ) : (
          filtered.map(dog => <DogRow key={dog.id} dog={dog} />)
        )}
      </div>

      {/* Suggested section */}
      {activeTab === 'All pals' && !search && (
        <div className="mx-4 mt-6 mb-4">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            Dogs you might know
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4">
            {suggestedDogs.map(dog => (
              <SuggestedDogRow
                key={dog.id}
                dog={dog}
                followed={!!followedSuggested[dog.id]}
                onFollow={toggleFollow}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
