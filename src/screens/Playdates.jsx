import { useNavigate } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import { formatPlaydate } from '../components/PlaydateModal'
import { followedDogs, myDog, parks, nikoBase } from '../data/sample'
import { useApp } from '../context/AppContext'
import { useNiko } from '../context/NikoContext'

const allDogsBase = [myDog, nikoBase, ...followedDogs]

function getDog(id, nikoLive) {
  if (id === 'niko') return nikoLive
  return allDogsBase.find(d => d.id === id) ?? null
}

function getPark(id) {
  return parks.find(p => p.id === id)
}

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200' },
  confirmed: { label: 'Confirmed', bg: 'bg-[#e8f7f2]',  text: 'text-[#1D9E75]',  border: 'border-[#c3e9da]' },
  declined:  { label: 'Declined',  bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200' },
}

function PlaydateCard({ pd, myDogId, nikoLive, onAccept, onDecline }) {
  const isIncoming = pd.toDogId === myDogId
  const otherDogId = isIncoming ? pd.fromDogId : pd.toDogId
  const otherDog = getDog(otherDogId, nikoLive)
  const park = getPark(pd.parkId)
  const st = STATUS_CONFIG[pd.status] ?? STATUS_CONFIG.pending
  const isPast = new Date(`${pd.date}T23:59:00`) < new Date()
  const isPending = pd.status === 'pending' && isIncoming && !isPast

  if (!otherDog || !park) return null

  return (
    <div className={`bg-white rounded-2xl border ${isPending ? 'border-amber-300 shadow-amber-100 shadow-md' : 'border-gray-100'} overflow-hidden`}>
      {isPending && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2">
          <span className="text-sm">🐾</span>
          <p className="text-xs font-bold text-amber-700">Playdate request from {otherDog.name}!</p>
        </div>
      )}
      <div className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <DogAvatar dog={otherDog} size="md" showStatus />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="font-black text-gray-900 text-sm">
                {isIncoming ? otherDog.name : `You & ${otherDog.name}`}
              </p>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.bg} ${st.text} ${st.border}`}>
                {st.label}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#1D9E75]">
              📍 {park.name}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              🗓 {formatPlaydate(pd.date, pd.time)}
            </p>
            {pd.note && (
              <p className="text-xs text-gray-400 italic mt-1">"{pd.note}"</p>
            )}
          </div>
        </div>

        {/* Accept / Decline for pending incoming */}
        {isPending && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onAccept(pd.id)}
              className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white active:scale-95 transition-transform"
              style={{ background: '#1D9E75' }}
            >
              ✓ Accept
            </button>
            <button
              onClick={() => onDecline(pd.id)}
              className="flex-1 py-2.5 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-600 active:scale-95 transition-transform"
            >
              Decline
            </button>
          </div>
        )}

        {/* Confirmed upcoming action */}
        {pd.status === 'confirmed' && !isPast && (
          <div className="mt-3 flex items-center gap-2 bg-[#e8f7f2] rounded-xl px-3 py-2">
            <span className="text-base">🎉</span>
            <p className="text-xs font-semibold text-[#1D9E75] flex-1">It's on! See you there 🐾</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Playdates() {
  const navigate = useNavigate()
  const { playdates, updatePlaydate } = useApp()
  const { nikoLive } = useNiko()
  const myDogId = myDog.id

  const now = new Date()
  const upcoming = playdates.filter(pd =>
    pd.status !== 'declined' && new Date(`${pd.date}T23:59:00`) >= now
  ).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

  const past = playdates.filter(pd =>
    new Date(`${pd.date}T23:59:00`) < now
  ).sort((a, b) => b.date.localeCompare(a.date))

  const pendingIncoming = upcoming.filter(pd => pd.toDogId === myDogId && pd.status === 'pending')

  const handleAccept = (id) => updatePlaydate(id, { status: 'confirmed' })
  const handleDecline = (id) => updatePlaydate(id, { status: 'declined' })

  const cardProps = { myDogId, nikoLive, onAccept: handleAccept, onDecline: handleDecline }

  return (
    <div className="bg-gray-50 min-h-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-500 p-1 -ml-1 text-xl font-light">‹</button>
        <h1 className="font-black text-gray-900 text-lg flex-1">Playdates 🐾</h1>
        {pendingIncoming.length > 0 && (
          <span className="bg-amber-400 text-white text-[10px] font-black rounded-full px-2 py-0.5">
            {pendingIncoming.length} new
          </span>
        )}
      </div>

      <div className="px-4 pt-4 pb-6 flex flex-col gap-3">
        {/* Pending incoming — action required first */}
        {pendingIncoming.length > 0 && (
          <>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Waiting on you</p>
            {pendingIncoming.map(pd => <PlaydateCard key={pd.id} pd={pd} {...cardProps} />)}
          </>
        )}

        {/* Upcoming confirmed */}
        {upcoming.filter(pd => pd.status === 'confirmed' || (pd.status === 'pending' && pd.fromDogId === myDogId)).length > 0 && (
          <>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-2">Upcoming</p>
            {upcoming
              .filter(pd => pd.status === 'confirmed' || (pd.status === 'pending' && pd.fromDogId === myDogId))
              .map(pd => <PlaydateCard key={pd.id} pd={pd} {...cardProps} />)}
          </>
        )}

        {/* Past */}
        {past.length > 0 && (
          <>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-2">Past</p>
            {past.map(pd => <PlaydateCard key={pd.id} pd={pd} {...cardProps} />)}
          </>
        )}

        {playdates.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="text-5xl mb-3">🐾</div>
            <p className="font-bold text-gray-800 mb-1">No playdates yet</p>
            <p className="text-sm text-gray-500">Visit a pal's profile to request one!</p>
          </div>
        )}
      </div>
    </div>
  )
}
