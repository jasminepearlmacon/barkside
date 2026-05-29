import { useState } from 'react'
import { Link } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import { SearchIcon } from '../components/Icons'
import { followedDogs, suggestedDogs, parks } from '../data/sample'
import { useApp } from '../context/AppContext'

const allDogs = [
  ...followedDogs,
  ...suggestedDogs.map(d => ({ ...d, status: d.status || 'not-out' })),
]

const BREED_CHIPS = [
  { label: 'Golden', match: 'golden' },
  { label: 'Lab',    match: 'lab' },
  { label: 'Doodle', match: 'doodle' },
  { label: 'GSD',    match: 'shepherd' },
  { label: 'Husky',  match: 'husky' },
  { label: 'Poodle', match: 'poodle' },
  { label: 'Beagle', match: 'beagle' },
  { label: 'Corgi',  match: 'corgi' },
  { label: 'Bulldog',match: 'bulldog' },
  { label: 'Collie', match: 'collie' },
  { label: 'Aussie', match: 'australian' },
  { label: 'Klee Kai',match: 'klee kai' },
]

function matchesPark(dog, term) {
  const t = term.toLowerCase()
  return (dog.hangouts ?? []).some(h => h.park.toLowerCase().includes(t))
}

export default function Dogs() {
  const { myDogProfile } = useApp()
  const [search, setSearch] = useState('')
  const [breedFilter, setBreedFilter] = useState(null)
  const [nearMe, setNearMe] = useState(false)

  // My dog's home parks (from onboarding or default)
  const myParkIds = myDogProfile?.homeParkIds ?? []
  const myParkNames = myParkIds.map(id => parks.find(p => p.id === id)?.name).filter(Boolean)

  const filtered = allDogs.filter(dog => {
    const q = search.toLowerCase().trim()

    // Near me: dogs who share a park with me
    if (nearMe && myParkIds.length > 0) {
      const dogParkIds = (dog.hangouts ?? []).map(h => parks.find(p => p.name === h.park)?.id).filter(Boolean)
      if (!dogParkIds.some(id => myParkIds.includes(id))) return false
    }

    // Breed chip filter
    if (breedFilter) {
      if (!dog.breed.toLowerCase().includes(breedFilter)) return false
    }

    if (!q) return true

    return (
      dog.name.toLowerCase().includes(q) ||
      dog.breed.toLowerCase().includes(q) ||
      matchesPark(dog, q)
    )
  })

  const toggleBreed = (match) => {
    setBreedFilter(prev => prev === match ? null : match)
    setSearch('')
  }

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 pt-4 pb-3">
        <h1 className="text-xl font-black text-gray-900 mb-3">Discover dogs</h1>

        {/* Search bar */}
        <div className="relative mb-2.5">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setBreedFilter(null) }}
            placeholder="Search name, breed, or park…"
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30 transition"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg leading-none"
            >
              ×
            </button>
          )}
        </div>

        {/* Breed chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-2">
          {BREED_CHIPS.map(chip => (
            <button
              key={chip.match}
              onClick={() => toggleBreed(chip.match)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                breedFilter === chip.match
                  ? 'bg-[#1D9E75] text-white border-[#1D9E75]'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Near me toggle */}
        <button
          onClick={() => setNearMe(v => !v)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            nearMe
              ? 'bg-blue-500 text-white border-blue-500'
              : 'bg-white text-gray-600 border-gray-200'
          }`}
        >
          <span>📍</span>
          <span>Near me</span>
          {nearMe && myParkIds.length > 0 && (
            <span className="opacity-75">· {myParkNames[0]}{myParkNames.length > 1 ? ` +${myParkNames.length - 1}` : ''}</span>
          )}
        </button>
      </div>

      <div className="px-4 mt-4 pb-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="text-5xl mb-3">🐾</span>
            <p className="font-bold text-gray-800 text-base mb-1">No dogs found</p>
            <p className="text-sm text-gray-500">They might not be on Barkside yet!</p>
            {(search || breedFilter || nearMe) && (
              <button
                onClick={() => { setSearch(''); setBreedFilter(null); setNearMe(false) }}
                className="mt-4 text-sm text-[#1D9E75] font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
            {filtered.map(dog => (
              <Link
                key={dog.id}
                to={`/dog/${dog.id}`}
                className="flex items-center gap-3 p-4 active:bg-gray-50 transition-colors"
              >
                <DogAvatar dog={dog} size="md" showStatus />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm">{dog.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{dog.breed} · {dog.age}yr · {dog.sex}</p>
                  {dog.hangouts?.length > 0 && (
                    <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                      📍 {dog.hangouts[0].park}
                    </p>
                  )}
                </div>
                {dog.status === 'checked-in' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e8f7f2] text-[#1D9E75] border border-[#c3e9da] flex-shrink-0">
                    At park
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
