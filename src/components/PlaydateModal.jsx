import { useState } from 'react'
import { parks } from '../data/sample'
import DogAvatar from './DogAvatar'

// Only show the most nearby/popular parks at the top for quick picking
const QUICK_PARKS = parks.slice(0, 12)

export function formatPlaydate(date, time) {
  if (!date || !time) return ''
  // Add noon to avoid timezone shifting the date
  const d = new Date(`${date}T12:00:00`)
  const [h, m] = time.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = ((h + 11) % 12) + 1
  const timeStr = m === 0 ? `${h12} ${ampm}` : `${h12}:${String(m).padStart(2, '0')} ${ampm}`
  const now = new Date()
  const diffDays = Math.round((d - now) / 86400000)
  if (diffDays === 0) return `Today at ${timeStr}`
  if (diffDays === 1) return `Tomorrow at ${timeStr}`
  if (diffDays < 7) return `${d.toLocaleDateString('en-US', { weekday: 'long' })} at ${timeStr}`
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${timeStr}`
}

// Today's date string for min date on input
const todayStr = new Date().toISOString().slice(0, 10)

export default function PlaydateModal({ myDog, targetDog, onSend, onClose }) {
  const [parkId, setParkId] = useState(
    targetDog.hangouts?.[0] ? parks.find(p => p.name === targetDog.hangouts[0].park)?.id ?? 'fuller' : 'fuller'
  )
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)

  const selectedPark = parks.find(p => p.id === parkId)

  const handleSend = () => {
    if (!date) return
    const playdate = {
      id: `pd-${Date.now()}`,
      fromDogId: myDog.id,
      toDogId: targetDog.id,
      parkId,
      date,
      time,
      note: note.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    onSend(playdate)
    setSent(true)
    setTimeout(onClose, 1800)
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center" style={{ maxWidth: 390, margin: '0 auto' }}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full bg-white rounded-t-3xl shadow-2xl pb-8 z-10 max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        {sent ? (
          <div className="flex flex-col items-center py-10 px-6 text-center">
            <div className="text-5xl mb-3">🐾</div>
            <p className="font-black text-gray-900 text-xl mb-1">Playdate requested!</p>
            <p className="text-sm text-gray-500">
              {targetDog.name}'s owner will be notified. Get those zoomies ready!
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="px-5 pt-2 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <DogAvatar dog={myDog} size="sm" />
                  <span className="text-xl text-gray-400">+</span>
                  <DogAvatar dog={targetDog} size="sm" />
                </div>
                <div>
                  <p className="font-black text-gray-900">Request a playdate</p>
                  <p className="text-xs text-gray-500">{myDog.name} & {targetDog.name}</p>
                </div>
                <button onClick={onClose} className="ml-auto text-gray-400 text-2xl font-light leading-none">×</button>
              </div>
            </div>

            <div className="px-5 pt-4 flex flex-col gap-4">
              {/* Park picker */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">📍 Pick a park</p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_PARKS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => setParkId(p.id)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-left border-2 transition-all ${
                        parkId === p.id
                          ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]'
                          : 'border-gray-100 text-gray-700'
                      }`}
                    >
                      {p.name.replace(' Dog Park', '').replace(' Off-Leash Area', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">📅 Date</p>
                  <input
                    type="date"
                    value={date}
                    min={todayStr}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 outline-none"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">⏰ Time</p>
                  <select
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 outline-none"
                  >
                    {['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'].map(t => {
                      const [h] = t.split(':').map(Number)
                      const ampm = h >= 12 ? 'PM' : 'AM'
                      const h12 = ((h + 11) % 12) + 1
                      return <option key={t} value={t}>{h12}:00 {ampm}</option>
                    })}
                  </select>
                </div>
              </div>

              {/* Preview */}
              {date && (
                <div className="bg-[#e8f7f2] rounded-xl px-3 py-2.5 border border-[#c3e9da]">
                  <p className="text-sm font-bold text-[#1D9E75]">
                    🐾 {selectedPark?.name} · {formatPlaydate(date, time)}
                  </p>
                </div>
              )}

              {/* Note */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">💬 Add a note <span className="font-normal text-gray-400">(optional)</span></p>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder={`Hey! Want to bring ${targetDog.name} to the park? 🐾`}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none resize-none"
                />
              </div>

              {/* Send button */}
              <button
                onClick={handleSend}
                disabled={!date}
                className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95 disabled:opacity-40"
                style={{ background: '#1D9E75' }}
              >
                Send playdate request 🐾
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
