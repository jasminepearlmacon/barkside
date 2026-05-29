import { useState } from 'react'
import { useNiko, getScheduleStatus, getAutoBoneParkId } from '../context/NikoContext'
import { parks, vibeConfig, myDog } from '../data/sample'
import { useSeason } from '../context/SeasonContext'
import { themeConfig, isDoubleBoneTuesday, isGoldenBoneDay } from '../utils/season'
import BarksideWrapped from '../components/BarksideWrapped'
import { useApp } from '../context/AppContext'

const vibes = ['Full zoomies', 'Chill mode', 'Super social', 'Tired pup']
const conditionOptions = ['Dry & sunny', 'A bit muddy', 'Busy today', 'Nice & quiet', 'Off-leash', 'On-leash']

const schedule = [
  { time: '9am – 1pm', park: 'Cherry Creek State Park', vibe: 'Full zoomies', icon: '🌅' },
  { time: '1pm – 5pm', park: 'Cherry Creek State Park', vibe: 'Chill mode', icon: '☀️' },
  { time: '5pm – 9pm', park: 'Barnum Dog Park', vibe: 'Full zoomies', icon: '🌆' },
  { time: '9pm – 9am', park: 'Home resting 🐾', vibe: null, icon: '🌙' },
]

function StatusBadge({ nikoLive }) {
  const isCheckedIn = nikoLive.status === 'checked-in'
  const isHome = nikoLive.homeResting
  return (
    <div className={`rounded-2xl p-4 border-2 ${isCheckedIn ? 'bg-[#e8f7f2] border-[#c3e9da]' : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={`w-3 h-3 rounded-full ${isCheckedIn ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
        <span className="font-bold text-sm text-gray-800">
          {isCheckedIn ? 'Checked in' : isHome ? 'Home resting 🐾' : 'Not out'}
        </span>
      </div>
      {isCheckedIn && (
        <>
          <p className="font-bold text-[#0369a1] text-base">{nikoLive.park}</p>
          {nikoLive.vibe && (
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${vibeConfig[nikoLive.vibe]?.bg} ${vibeConfig[nikoLive.vibe]?.text}`}>
                {vibeConfig[nikoLive.vibe]?.emoji} {nikoLive.vibe}
              </span>
              {nikoLive.conditions?.map(c => (
                <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">{c}</span>
              ))}
            </div>
          )}
          {nikoLive.checkinTime && (
            <p className="text-xs text-gray-500 mt-1.5">Checked in {nikoLive.checkinTime}</p>
          )}
        </>
      )}
    </div>
  )
}

export default function NikoAdmin() {
  const { nikoLive, mode, setMode, manualStatus, setManualStatus, boneParkId, manualBoneParkId, setBonePark, clearBoneOverride, isGoldenBone, isDoubleBone } = useNiko()
  const { activeThemeKey, themeOverride, setThemeOverride, clearThemeOverride } = useSeason()
  const { resetOnboarding } = useApp()
  const sched = getScheduleStatus()
  const hour = new Date().getHours()
  const autoBoneParkId = getAutoBoneParkId()
  const bonePark = parks.find(p => p.id === boneParkId)

  const activeScheduleIdx =
    hour >= 17 && hour < 21 ? 2 :
    hour >= 13 && hour < 17 ? 1 :
    hour >= 9 && hour < 13 ? 0 : 3

  const [draft, setDraft] = useState({ ...manualStatus })
  const [saved, setSaved] = useState(false)
  const [showWrappedPreview, setShowWrappedPreview] = useState(false)

  const today = new Date()
  const isActuallyTuesday = isDoubleBoneTuesday(today)
  const isActuallyFirstSaturday = isGoldenBoneDay(today)

  const toggleCondition = (c) =>
    setDraft(prev => ({
      ...prev,
      conditions: prev.conditions.includes(c)
        ? prev.conditions.filter(x => x !== c)
        : [...prev.conditions, c],
    }))

  const handleSave = () => {
    setManualStatus(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#0369a1] flex items-center justify-center font-black text-lg">N</div>
          <div>
            <h1 className="font-black text-white text-base leading-tight">Niko Control Panel</h1>
            <p className="text-xs text-gray-400">Barkside HQ · Admin only</p>
          </div>
          <span className="ml-auto text-[10px] font-bold px-2 py-1 rounded-full bg-[#0369a1]/20 text-[#38bdf8] border border-[#0369a1]/40">
            LIVE
          </span>
        </div>
      </div>

      <div className="px-4 py-5 flex flex-col gap-5">

        {/* Mode toggle */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Mode</p>
          <div className="flex gap-2 p-1 bg-gray-800 rounded-xl">
            {['auto', 'manual'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                  mode === m
                    ? 'bg-[#0369a1] text-white shadow-lg shadow-[#0369a1]/30'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {m === 'auto' ? '⏰ Auto' : '🎛️ Manual'}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-gray-500 mt-1.5 text-center">
            {mode === 'auto'
              ? 'Niko follows his time-based schedule automatically'
              : 'Manual mode overrides auto — you control Niko\'s live status'}
          </p>
        </div>

        {/* Live status */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Live Status {mode === 'manual' && <span className="text-amber-400 ml-1">· Manual override active</span>}
          </p>
          <StatusBadge nikoLive={nikoLive} />
        </div>

        {/* Auto schedule reference */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Auto Schedule</p>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            {schedule.map((slot, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 px-4 py-3 border-b border-gray-800 last:border-0 transition-colors ${
                  mode === 'auto' && i === activeScheduleIdx ? 'bg-[#0369a1]/10' : ''
                }`}
              >
                <span className="text-lg">{slot.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400">{slot.time}</p>
                  <p className="text-sm font-semibold text-gray-100 leading-tight">{slot.park}</p>
                  {slot.vibe && (
                    <span className={`text-[10px] font-semibold ${vibeConfig[slot.vibe]?.text}`}>
                      {vibeConfig[slot.vibe]?.emoji} {slot.vibe}
                    </span>
                  )}
                </div>
                {mode === 'auto' && i === activeScheduleIdx && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 flex-shrink-0">
                    NOW
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Manual controls */}
        {mode === 'manual' && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Manual Controls</p>

            {/* Status toggle */}
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Niko's status</p>
              <div className="flex gap-2">
                {[
                  { value: 'checked-in', label: '🟢 Checked in', home: false },
                  { value: 'not-out', label: '🐾 Home resting', home: true },
                ].map(({ value, label, home }) => (
                  <button
                    key={value}
                    onClick={() => setDraft(d => ({ ...d, status: value, homeResting: home, ...(!home ? {} : { park: null, parkId: null, vibe: null, conditions: [] }) }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                      draft.status === value
                        ? 'bg-[#0369a1] text-white border-[#0369a1]'
                        : 'bg-gray-800 text-gray-400 border-gray-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {draft.status === 'checked-in' && (
              <>
                {/* Park selector */}
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Park</p>
                  <div className="flex flex-col gap-2">
                    {parks.map(park => (
                      <button
                        key={park.id}
                        onClick={() => setDraft(d => ({ ...d, park: park.name, parkId: park.id }))}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${
                          draft.parkId === park.id
                            ? 'bg-[#0369a1]/20 border-[#0369a1] text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-300'
                        }`}
                      >
                        <span>🌳</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold leading-tight">{park.name}</p>
                          <p className="text-xs text-gray-500">{park.distance} · {park.leash}</p>
                        </div>
                        {draft.parkId === park.id && <span className="text-[#38bdf8] text-sm">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vibe selector */}
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Vibe</p>
                  <div className="grid grid-cols-2 gap-2">
                    {vibes.map(v => (
                      <button
                        key={v}
                        onClick={() => setDraft(d => ({ ...d, vibe: v }))}
                        className={`py-2.5 px-3 rounded-xl text-sm font-semibold border-2 text-left transition-all ${
                          draft.vibe === v
                            ? 'bg-[#0369a1]/20 border-[#0369a1] text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                      >
                        {vibeConfig[v]?.emoji} {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditions */}
                <div className="mb-5">
                  <p className="text-xs text-gray-500 mb-2">Conditions</p>
                  <div className="flex flex-wrap gap-2">
                    {conditionOptions.map(c => (
                      <button
                        key={c}
                        onClick={() => toggleCondition(c)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${
                          draft.conditions.includes(c)
                            ? 'bg-[#0369a1] text-white border-[#0369a1]'
                            : 'bg-gray-800 text-gray-400 border-gray-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Save button */}
            <button
              onClick={handleSave}
              className={`w-full py-3.5 rounded-2xl font-bold text-base transition-all active:scale-95 ${
                saved
                  ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                  : 'bg-[#0369a1] text-white shadow-lg shadow-[#0369a1]/30 hover:bg-[#0284c7]'
              }`}
            >
              {saved ? '✓ Live!' : '🚀 Go Live'}
            </button>
          </div>
        )}

        {/* Bone of the Day */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">🦴 Bone of the Day</p>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-3">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">🦴</span>
              <div>
                <p className="text-sm font-bold text-amber-400">{bonePark?.name ?? '—'}</p>
                <p className="text-xs text-gray-500">
                  {manualBoneParkId ? 'Manual override active' : `Auto (day ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`}
                </p>
              </div>
              {manualBoneParkId && (
                <button
                  onClick={clearBoneOverride}
                  className="ml-auto text-xs font-semibold text-gray-400 hover:text-red-400 transition-colors"
                >
                  Reset to auto
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 mb-2">Override bone park</p>
          <div className="flex flex-col gap-2">
            {parks.map(park => (
              <button
                key={park.id}
                onClick={() => setBonePark(park.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${
                  boneParkId === park.id
                    ? 'bg-amber-500/20 border-amber-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-300'
                }`}
              >
                <span>{park.id === autoBoneParkId && !manualBoneParkId ? '🦴' : '🌳'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{park.name}</p>
                  <p className="text-xs text-gray-500">{park.distance}</p>
                </div>
                {boneParkId === park.id && <span className="text-amber-400 text-sm">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Season Override */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">🎄 Season Override</p>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-3">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">{themeConfig[activeThemeKey]?.emoji ?? '🐾'}</span>
              <div>
                <p className="text-sm font-bold text-purple-400">{themeConfig[activeThemeKey]?.name ?? 'Default'}</p>
                <p className="text-xs text-gray-500">
                  {themeOverride ? 'Manual override active' : 'Auto (based on today\'s date)'}
                </p>
              </div>
              {themeOverride && (
                <button
                  onClick={clearThemeOverride}
                  className="ml-auto text-xs font-semibold text-gray-400 hover:text-red-400 transition-colors"
                >
                  Reset to auto
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] text-gray-500">
              {isActuallyTuesday && <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold">🦴🦴 Double Bone Tuesday active</span>}
              {isActuallyFirstSaturday && <span className="px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 font-semibold">🏅 Golden Bone Saturday active</span>}
            </div>
          </div>
          <p className="text-xs text-gray-500 mb-2">Force a seasonal theme</p>
          <div className="flex flex-col gap-2">
            {Object.entries(themeConfig).map(([key, t]) => (
              <button
                key={key}
                onClick={() => key === activeThemeKey && themeOverride ? clearThemeOverride() : setThemeOverride(key)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${
                  activeThemeKey === key
                    ? 'bg-purple-500/20 border-purple-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-300'
                }`}
              >
                <span className="text-xl">{t.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.boneName} · {t.decorations ?? 'No decorations'}</p>
                </div>
                {activeThemeKey === key && <span className="text-purple-400 text-sm">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Wrapped Preview */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">🎁 Barkside Wrapped Preview</p>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-3">
            <p className="text-sm text-gray-300 mb-1">Preview how Wrapped cards look before December.</p>
            <p className="text-xs text-gray-500">Shows {myDog.name}'s sample Wrapped card for {new Date().getFullYear() - 1}.</p>
          </div>
          <button
            onClick={() => setShowWrappedPreview(true)}
            className="w-full py-3 rounded-2xl font-bold text-sm text-white active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #d4af37, #b8860b)' }}
          >
            🎁 Preview Wrapped Card
          </button>
        </div>

        {/* Onboarding Reset */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">🐾 Onboarding</p>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-3">
            <p className="text-sm text-gray-300 mb-1">Reset the onboarding flow for testing.</p>
            <p className="text-xs text-gray-500">Next app reload will show the full onboarding again.</p>
          </div>
          <button
            onClick={() => { resetOnboarding(); alert('Onboarding reset! Reload the page.') }}
            className="w-full py-3 rounded-2xl font-bold text-sm text-white bg-red-600 active:scale-95 transition-transform"
          >
            🔄 Reset Onboarding
          </button>
        </div>

        <p className="text-center text-xs text-gray-600 pb-4">
          Changes are instant · Niko is loved by {(1203).toLocaleString()} followers
        </p>
      </div>

      {showWrappedPreview && (
        <BarksideWrapped dog={myDog} year={new Date().getFullYear() - 1} onClose={() => setShowWrappedPreview(false)} />
      )}
    </div>
  )
}
