import { useState } from 'react'
import { Link } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import { SearchIcon } from '../components/Icons'
import { followedDogs, suggestedDogs } from '../data/sample'

const allDogs = [
  ...followedDogs,
  ...suggestedDogs.map(d => ({ ...d, status: d.status || 'not-out' })),
]

export default function Dogs() {
  const [search, setSearch] = useState('')

  const filtered = allDogs.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.breed.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 pt-4 pb-3">
        <h1 className="text-xl font-black text-gray-900 mb-3">Discover dogs</h1>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or breed..."
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30 transition"
          />
        </div>
      </div>

      <div className="px-4 mt-4 pb-4">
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
              </div>
              {dog.status === 'checked-in' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e8f7f2] text-[#1D9E75] border border-[#c3e9da] flex-shrink-0">
                  At park
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
