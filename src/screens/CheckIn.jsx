import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DogAvatar from '../components/DogAvatar'
import PhotoPicker from '../components/PhotoPicker'
import { ChevronLeftIcon, CheckIcon, MapPinIcon } from '../components/Icons'
import { parks, followedDogs, myDog, vibeConfig, milestoneTypes } from '../data/sample'
import { useApp } from '../context/AppContext'
import { getHolidayBadgesForToday, isNewYearsDay } from '../utils/season'

const vibes = ['Full zoomies', 'Chill mode', 'Super social', 'Tired pup']
const conditionOptions = ['Dry & sunny', 'A bit muddy', 'Busy today', 'Nice & quiet']

function ProgressDots({ step, total = 3 }) {
  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full transition-all ${
            i < step ? 'w-6 bg-[#1D9E75]' : i === step ? 'w-6 bg-[#1D9E75]/50' : 'w-2 bg-gray-200'
          }`}
        />
      ))}
    </div>
  )
}

function ParkCard({ park, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(park)}
      className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
        selected ? 'border-[#1D9E75] bg-[#f0faf5]' : 'border-gray-100 bg-white hover:border-gray-200'
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
        selected ? 'bg-[#1D9E75]' : 'bg-gray-100'
      }`}>
        <span className="text-lg">🌳</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="font-bold text-gray-900 text-sm leading-tight">{park.name}</p>
          {selected && <CheckIcon className="w-4 h-4 text-[#1D9E75] flex-shrink-0" />}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-gray-500">{park.distance}</span>
          <span className="text-gray-300">·</span>
          <span className="text-xs font-semibold text-gray-700">{park.dogCount} dogs</span>
          {park.hasPals && (
            <>
              <span className="text-gray-300">·</span>
              <span className="text-xs font-semibold text-[#1D9E75]">🐾 pals here</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
            park.leash === 'Off-leash' ? 'bg-[#e8f7f2] text-[#1D9E75]' : 'bg-red-50 text-red-600'
          }`}>{park.leash}</span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{park.condition}</span>
        </div>
      </div>
    </button>
  )
}

function VibeCard({ vibe, selected, onSelect }) {
  const cfg = vibeConfig[vibe]
  return (
    <button
      onClick={() => onSelect(vibe)}
      className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all active:scale-[0.97] ${
        selected ? 'border-[#1D9E75] bg-[#f0faf5]' : 'border-gray-100 bg-white'
      }`}
    >
      <span className="text-2xl">{cfg.emoji}</span>
      <span className={`text-xs font-bold text-center leading-tight ${selected ? 'text-[#1D9E75]' : 'text-gray-700'}`}>
        {vibe}
      </span>
    </button>
  )
}

export default function CheckIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addFeedPost, addStory, earnHolidayBadge, recordCoCheckin, claimFirstPupOfYear, checkIn, checkOut, myDogLive } = useApp()
  const activeDog = myDogLive ?? myDog
  const preSelectedParkId = location.state?.parkId

  const [step, setStep] = useState(0)
  const [selectedPark, setSelectedPark] = useState(
    preSelectedParkId ? parks.find(p => p.id === preSelectedParkId) ?? null : null
  )
  const [selectedVibe, setSelectedVibe] = useState(null)
  const [selectedConditions, setSelectedConditions] = useState([])
  const [photoUrl, setPhotoUrl] = useState(null)
  const [checkedIn, setCheckedIn] = useState(false)
  const [addToStory, setAddToStory] = useState(true)
  const [earnedBadge, setEarnedBadge] = useState(null)

  const toggleCondition = (c) =>
    setSelectedConditions(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])

  const palDogs = selectedPark
    ? followedDogs.filter(d => d.status === 'checked-in' && d.parkId === selectedPark.id)
    : []

  const handleCheckIn = () => {
    // Auto-award all applicable holiday badges
    const holidayBadges = getHolidayBadgesForToday()
    let primaryBadge = null

    // New Year's Day special: check for First Pup of the Year
    if (isNewYearsDay()) {
      const isFirst = claimFirstPupOfYear(activeDog.id)
      if (isFirst) {
        earnHolidayBadge(activeDog.id, 'first-pup-of-year')
        primaryBadge = 'first-pup-of-year'
        // Still award new-year-pup too if in list
      } else {
        primaryBadge = holidayBadges[0] ?? null
      }
    } else {
      primaryBadge = holidayBadges[0] ?? null
    }

    for (const badge of holidayBadges) {
      earnHolidayBadge(activeDog.id, badge)
    }
    setEarnedBadge(primaryBadge)

    // Record co-checkins with pals at same park (Friends for Life)
    if (selectedPark) {
      for (const pal of palDogs) {
        recordCoCheckin(activeDog.id, pal.id, selectedPark.id)
      }
    }
    // Update live check-in state so the whole app knows
    checkIn(selectedPark?.id ?? null, selectedPark?.name ?? null, selectedVibe, selectedConditions)

    // Create a feed post for this check-in
    addFeedPost({
      id: `checkin-${Date.now()}`,
      type: 'checkin',
      dogId: activeDog.id,
      photoUrl: photoUrl ?? null,
      caption: null,
      parkId: selectedPark?.id ?? null,
      parkName: selectedPark?.name ?? null,
      vibe: selectedVibe,
      conditions: selectedConditions,
      createdAt: new Date().toISOString(),
    })
    if (addToStory) {
      addStory({
        id: `story-checkin-${Date.now()}`,
        dogId: activeDog.id,
        photoUrl: photoUrl ?? null,
        caption: selectedVibe
          ? `${vibeConfig[selectedVibe].emoji} ${selectedVibe} at ${selectedPark?.name}`
          : selectedPark?.name ?? null,
        parkName: selectedPark?.name ?? null,
        type: 'checkin',
        createdAt: new Date().toISOString(),
      })
    }
    setCheckedIn(true)
  }

  if (checkedIn) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <div className="flex flex-col items-center justify-center flex-1 px-6 text-center">
          {/* Check-in photo preview on success */}
          {photoUrl && (
            <div className="w-full mb-5 rounded-2xl overflow-hidden shadow-md">
              <img src={photoUrl} alt="Check-in" className="w-full h-40 object-cover" />
            </div>
          )}
          <div className="relative mb-6">
            <DogAvatar dog={myDog} size="xl" />
            <div className="absolute -top-2 -right-2 w-10 h-10 bg-[#1D9E75] rounded-full flex items-center justify-center border-4 border-white shadow-md">
              <CheckIcon className="w-5 h-5 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-black text-gray-900">You're in!</h1>
          <p className="text-sm text-gray-500 mt-1">
            <span className="font-semibold text-gray-700">{activeDog.name}</span> checked in at
          </p>
          <p className="text-base font-bold text-[#1D9E75] mt-0.5">{selectedPark?.name}</p>

          {selectedVibe && (
            <div className={`mt-3 px-4 py-1.5 rounded-full ${vibeConfig[selectedVibe].bg} ${vibeConfig[selectedVibe].text} text-sm font-semibold`}>
              {vibeConfig[selectedVibe].emoji} {selectedVibe}
            </div>
          )}

          {photoUrl && (
            <p className="mt-2 text-xs text-[#1D9E75] font-semibold">📸 Photo shared to BarkSpace</p>
          )}

          {/* Holiday badge earned! */}
          {earnedBadge && milestoneTypes[earnedBadge] && (
            <div className="mt-3 px-4 py-3 bg-amber-50 rounded-2xl border border-amber-200 w-full flex items-center gap-3">
              <span className="text-2xl">{milestoneTypes[earnedBadge].emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-black text-amber-800">Badge earned! {milestoneTypes[earnedBadge].label}</p>
                <p className="text-xs text-amber-600 mt-0.5">{milestoneTypes[earnedBadge].desc}</p>
              </div>
            </div>
          )}

          <div className="mt-6 px-4 py-3 bg-white rounded-2xl border border-gray-100 w-full shadow-sm">
            <p className="text-xs text-gray-500">
              <span className="font-bold text-gray-700">{activeDog.stats.followers} followers</span> were notified 🔔
            </p>
          </div>

          {palDogs.length > 0 && (
            <div className="mt-3 px-4 py-3 bg-[#e8f7f2] rounded-2xl border border-[#c3e9da] w-full">
              <p className="text-sm font-bold text-[#156844]">
                🐾 {palDogs.map(d => d.name).join(' & ')} {palDogs.length === 1 ? 'is' : 'are'} already here!
              </p>
              <p className="text-xs text-[#1D9E75] mt-0.5">Head to the park and say hi!</p>
            </div>
          )}
        </div>

        <div className="px-4 pb-8 flex flex-col gap-3">
          <button
            onClick={() => navigate('/map')}
            className="w-full py-3.5 rounded-2xl bg-[#1D9E75] text-white font-bold text-sm active:scale-95 transition-transform"
          >
            See who's here
          </button>
          <button
            onClick={() => { checkOut(); navigate('/home') }}
            className="w-full py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-bold text-sm active:scale-95 transition-transform"
          >
            Check out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate(-1)} className="p-1 -ml-1">
          <ChevronLeftIcon className="w-5 h-5 text-gray-700" />
        </button>
        <ProgressDots step={step} />
        <div className="w-7" />
      </div>

      <div className="flex-1 px-4 pt-5 pb-6">

        {/* Step 0: Pick a park */}
        {step === 0 && (
          <>
            <h1 className="text-xl font-black text-gray-900 mb-1">Pick a park</h1>
            <p className="text-sm text-gray-500 mb-5">Parks near you in Denver</p>
            <div className="flex flex-col gap-3">
              {parks.map(park => (
                <ParkCard
                  key={park.id}
                  park={park}
                  selected={selectedPark?.id === park.id}
                  onSelect={setSelectedPark}
                />
              ))}
            </div>
          </>
        )}

        {/* Step 1: Vibe, conditions, and optional photo */}
        {step === 1 && (
          <>
            <h1 className="text-xl font-black text-gray-900 mb-1">How's {activeDog.name} feeling?</h1>
            <p className="text-sm text-gray-500 mb-5">Helps friends know what to expect</p>

            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Today's vibe</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {vibes.map(v => (
                <VibeCard key={v} vibe={v} selected={selectedVibe === v} onSelect={setSelectedVibe} />
              ))}
            </div>

            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Park conditions</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {conditionOptions.map(c => (
                <button
                  key={c}
                  onClick={() => toggleCondition(c)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all active:scale-95 ${
                    selectedConditions.includes(c)
                      ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]'
                      : 'border-gray-200 bg-white text-gray-600'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Add a photo <span className="normal-case font-normal text-gray-400">(optional)</span></p>
            <PhotoPicker
              photoUrl={photoUrl}
              onPhoto={setPhotoUrl}
              onRemove={() => setPhotoUrl(null)}
              label="Share a moment from the park"
              compact
            />

            {/* Add to story toggle */}
            <div className="flex items-center justify-between mt-4 py-3 border-t border-gray-100">
              <div>
                <p className="text-sm font-semibold text-gray-800">Add to your story</p>
                <p className="text-xs text-gray-400 mt-0.5">Visible to followers for 24 hours</p>
              </div>
              <button
                type="button"
                onClick={() => setAddToStory(a => !a)}
                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${addToStory ? 'bg-[#1D9E75]' : 'bg-gray-200'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${addToStory ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </>
        )}

        {/* Step 2: Confirm */}
        {step === 2 && (
          <>
            <h1 className="text-xl font-black text-gray-900 mb-1">Looking good!</h1>
            <p className="text-sm text-gray-500 mb-5">Review your check-in</p>

            {/* Photo preview */}
            {photoUrl && (
              <div className="mb-4 rounded-2xl overflow-hidden shadow-sm">
                <img src={photoUrl} alt="Check-in" className="w-full h-44 object-cover" />
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <DogAvatar dog={myDog} size="md" />
                <div>
                  <p className="font-bold text-gray-900">{activeDog.name}</p>
                  <p className="text-xs text-gray-500">{activeDog.breed} · {activeDog.age}yr</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 mb-3">
                <MapPinIcon className="w-4 h-4 text-[#1D9E75] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-gray-900">{selectedPark?.name}</p>
                  <p className="text-xs text-gray-500">{selectedPark?.distance} · {selectedPark?.leash}</p>
                </div>
              </div>

              {selectedVibe && (
                <div className="flex flex-wrap gap-1.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${vibeConfig[selectedVibe].bg} ${vibeConfig[selectedVibe].text}`}>
                    {vibeConfig[selectedVibe].emoji} {selectedVibe}
                  </span>
                  {selectedConditions.map(c => (
                    <span key={c} className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 px-4 py-3 bg-[#e8f7f2] rounded-2xl border border-[#c3e9da] flex items-center gap-2">
              <span>🔔</span>
              <p className="text-sm text-[#156844]">
                <span className="font-bold">{activeDog.stats.followers} followers</span> will be notified
                {photoUrl && <span className="text-[#1D9E75]"> · Photo included 📸</span>}
              </p>
            </div>

            {palDogs.length > 0 && (
              <div className="mt-3 px-4 py-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center gap-2">
                <span>🐾</span>
                <p className="text-sm text-amber-800 font-semibold">
                  {palDogs.map(d => d.name).join(' & ')} {palDogs.length === 1 ? 'is' : 'are'} already at this park!
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Next / Check in button */}
      <div className="px-4 pb-8">
        {step < 2 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={step === 0 && !selectedPark}
            className="w-full py-3.5 rounded-2xl bg-[#1D9E75] text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all"
          >
            {step === 0 ? 'Continue' : 'Preview check-in'}
          </button>
        ) : (
          <button
            onClick={handleCheckIn}
            className="w-full py-3.5 rounded-2xl bg-[#1D9E75] text-white font-bold text-sm active:scale-95 transition-transform shadow-lg shadow-[#1D9E75]/30"
          >
            🐾 Check in now
          </button>
        )}
      </div>
    </div>
  )
}
