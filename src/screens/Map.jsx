import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import DogAvatar from '../components/DogAvatar'
import LostDogModal from '../components/LostDogModal'
import { MapPinIcon } from '../components/Icons'
import { parks, followedDogs, myDog, getDailyHint } from '../data/sample'
import { useNiko } from '../context/NikoContext'
import { getActiveTheme } from '../utils/season'

const DENVER = [39.7392, -104.9903]
const filterChips = ['All parks', 'Pals nearby', 'Off-leash', 'Not muddy', 'Open now']

// ── Weather helpers ──────────────────────────────────────────────────────────

const weatherCache = {}

function getWeatherInfo(code) {
  if (code === 0)                      return { label: 'Sunny',        icon: '☀️',  type: 'sunny' }
  if (code === 1)                      return { label: 'Mostly sunny', icon: '🌤️', type: 'sunny' }
  if (code === 2)                      return { label: 'Partly cloudy',icon: '⛅',  type: 'cloudy' }
  if (code === 3)                      return { label: 'Overcast',     icon: '☁️',  type: 'overcast' }
  if (code >= 45 && code <= 48)        return { label: 'Foggy',        icon: '🌫️', type: 'overcast' }
  if (code >= 51 && code <= 55)        return { label: 'Drizzle',      icon: '🌦️', type: 'rain' }
  if (code >= 61 && code <= 65)        return { label: 'Rainy',        icon: '🌧️', type: 'rain' }
  if (code >= 71 && code <= 77)        return { label: 'Snowy',        icon: '❄️',  type: 'snow' }
  if (code >= 80 && code <= 82)        return { label: 'Showers',      icon: '🌦️', type: 'rain' }
  if (code >= 85 && code <= 86)        return { label: 'Snow showers', icon: '🌨️', type: 'snow' }
  if (code >= 95 && code <= 99)        return { label: 'Thunderstorm', icon: '⛈️', type: 'rain' }
  return { label: 'Cloudy', icon: '☁️', type: 'overcast' }
}

function getWindLabel(mph) {
  if (mph < 8)  return 'Calm'
  if (mph < 13) return 'Light breeze'
  if (mph < 19) return 'Gentle breeze'
  if (mph < 25) return 'Moderate breeze'
  if (mph < 32) return 'Fresh breeze'
  if (mph < 39) return 'Strong breeze'
  return 'Windy'
}

function getWeatherStyle(temp, type) {
  const isPerfect = temp >= 55 && temp <= 75 && (type === 'sunny' || type === 'cloudy')
  if (isPerfect)                       return { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200', perfect: true }
  if (type === 'snow' || temp < 35)    return { bg: 'bg-blue-50',  text: 'text-blue-700',  border: 'border-blue-200',  perfect: false }
  if (type === 'rain')                 return { bg: 'bg-sky-50',   text: 'text-sky-700',   border: 'border-sky-200',   perfect: false }
  if (type === 'sunny' || temp > 75)   return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', perfect: false }
  return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', perfect: false }
}

function useWeather(park) {
  const [weather, setWeather] = useState(() => weatherCache[park?.id] ?? null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!park?.lat || !park?.lng) return
    if (weatherCache[park.id]) {
      setWeather(weatherCache[park.id])
      return
    }
    setLoading(true)
    setWeather(null)
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${park.lat}&longitude=${park.lng}&current=temperature_2m,weathercode,windspeed_10m&temperature_unit=fahrenheit&windspeed_unit=mph&forecast_days=1`
    fetch(url)
      .then(r => r.json())
      .then(({ current: c }) => {
        const result = { temp: Math.round(c.temperature_2m), code: c.weathercode, wind: Math.round(c.windspeed_10m) }
        weatherCache[park.id] = result
        setWeather(result)
      })
      .catch(() => setWeather(null))
      .finally(() => setLoading(false))
  }, [park?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  return { weather, loading }
}

function WeatherStrip({ park }) {
  const { weather, loading } = useWeather(park)

  if (loading) {
    return (
      <div className="mt-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-gray-200 animate-pulse" />
        <span className="text-xs text-gray-400">Fetching weather…</span>
      </div>
    )
  }
  if (!weather) return null

  const info   = getWeatherInfo(weather.code)
  const wind   = getWindLabel(weather.wind)
  const style  = getWeatherStyle(weather.temp, info.type)
  const cold   = weather.temp < 35 || info.type === 'snow'

  return (
    <div className={`mt-2 px-3 py-2 rounded-xl border ${style.bg} ${style.border} flex items-center justify-between gap-2`}>
      <div className={`flex items-center gap-1 text-sm font-semibold ${style.text} flex-wrap`}>
        <span className="text-base leading-none">{cold ? '❄️' : info.icon}</span>
        <span>{weather.temp}°F</span>
        <span className="opacity-50 font-normal text-xs">·</span>
        <span className="text-xs font-medium">{wind}</span>
        <span className="opacity-50 font-normal text-xs">·</span>
        <span className="text-xs font-medium">{info.label}</span>
      </div>
      {style.perfect && (
        <span className="text-[11px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
          ✨ Perfect park day!
        </span>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

const conditionChipStyle = {
  'Sunny': 'bg-amber-50 text-amber-700 border-amber-200',
  'Partly cloudy': 'bg-sky-50 text-sky-700 border-sky-200',
  'Overcast': 'bg-gray-100 text-gray-600 border-gray-200',
  'Cloudy': 'bg-gray-100 text-gray-600 border-gray-200',
  'Dry & sunny': 'bg-amber-50 text-amber-700 border-amber-200',
  'Slightly muddy': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Dry': 'bg-green-50 text-green-700 border-green-200',
  'Off-leash': 'bg-[#e8f7f2] text-[#1D9E75] border-[#c3e9da]',
  'On-leash': 'bg-red-50 text-red-600 border-red-200',
  'Busy today': 'bg-orange-50 text-orange-700 border-orange-200',
  'Very busy': 'bg-red-50 text-red-600 border-red-200',
  'Moderate': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Nice & quiet': 'bg-blue-50 text-blue-700 border-blue-200',
  'Breezy': 'bg-sky-50 text-sky-700 border-sky-200',
  'Sunny & breezy': 'bg-amber-50 text-amber-700 border-amber-200',
  'Windy': 'bg-sky-50 text-sky-700 border-sky-200',
  'Cool & shaded': 'bg-teal-50 text-teal-700 border-teal-200',
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
        active
          ? 'bg-[#1D9E75] text-white border-[#1D9E75]'
          : 'bg-white text-gray-600 border-gray-200'
      }`}
    >
      {label}
    </button>
  )
}

function ConditionTag({ label }) {
  const style = conditionChipStyle[label] || 'bg-gray-100 text-gray-600 border-gray-200'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {label}
    </span>
  )
}

function makePawIcon(isBone, hasPals, isSelected, dogCount = 0, isJuly4 = false) {
  const size = isSelected ? 44 : 36
  const bg = isBone ? '#f59e0b' : isSelected ? '#1D9E75' : '#ffffff'
  const iconColor = isBone ? '#fff' : isSelected ? '#fff' : '#1D9E75'
  const border = isSelected ? '3px solid #157a5c' : hasPals ? '3px solid #22c55e' : '2px solid #e5e7eb'
  const shadow = hasPals
    ? '0 0 0 4px rgba(34,197,94,0.25), 0 2px 8px rgba(0,0,0,0.25)'
    : '0 2px 6px rgba(0,0,0,0.2)'

  const inner = isBone
    ? `<span style="font-size:${isSelected ? 22 : 18}px;line-height:1">🦴</span>`
    : `<svg viewBox="0 0 24 24" width="${isSelected ? 20 : 16}" height="${isSelected ? 20 : 16}" fill="${iconColor}">
        <ellipse cx="12" cy="16" rx="4.5" ry="3.5"/>
        <ellipse cx="6.5" cy="10.5" rx="1.8" ry="2.2"/>
        <ellipse cx="17.5" cy="10.5" rx="1.8" ry="2.2"/>
        <ellipse cx="9" cy="7.5" rx="1.8" ry="2.2"/>
        <ellipse cx="15" cy="7.5" rx="1.8" ry="2.2"/>
      </svg>`

  const badgeSz = isSelected ? 18 : 15
  const badge = (isBone || dogCount === 0) ? '' : `<div style="
    position:absolute;bottom:-4px;right:-4px;
    min-width:${badgeSz}px;height:${badgeSz}px;border-radius:${badgeSz}px;
    background:#1D9E75;border:2px solid white;
    display:flex;align-items:center;justify-content:center;
    font-size:${isSelected ? 10 : 9}px;font-weight:900;color:white;
    padding:0 2px;font-family:-apple-system,sans-serif;line-height:1;
    box-shadow:0 1px 3px rgba(0,0,0,0.25);
  ">${dogCount}</div>`

  const flagPin = isJuly4 ? `<div style="
    position:absolute;top:-6px;left:-6px;
    font-size:${isSelected ? 14 : 12}px;line-height:1;
    filter:drop-shadow(0 1px 2px rgba(0,0,0,0.4));
    pointer-events:none;
  ">🇺🇸</div>` : ''

  const html = `<div style="position:relative;width:${size}px;height:${size}px;cursor:pointer;">
    <div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${bg};border:${border};box-shadow:${shadow};
      display:flex;align-items:center;justify-content:center;
      transition:transform 0.1s;
    ">${inner}</div>
    ${badge}
    ${flagPin}
  </div>`

  return L.divIcon({
    html,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export default function Map() {
  const navigate = useNavigate()
  const { nikoLive, boneParkId } = useNiko()
  const isJuly4 = getActiveTheme().key === 'fourth-of-july'
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef({})
  const userMarkerRef = useRef(null)

  const [mapReady, setMapReady] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All parks')
  const [selectedPark, setSelectedPark] = useState(parks[0])
  const [lostModalDog, setLostModalDog] = useState(null)

  // Merge Niko's live status into each park
  const liveParkData = parks.map(park => {
    const nikoHere = nikoLive.status === 'checked-in' && nikoLive.parkId === park.id
    return {
      ...park,
      activeDogIds: [...(park.activeDogIds || []), ...(nikoHere ? ['niko'] : [])],
      dogCount: park.dogCount + (nikoHere ? 1 : 0),
      hasPals: park.hasPals || nikoHere,
    }
  })

  const filteredParks = liveParkData.filter(park => {
    if (activeFilter === 'Pals nearby') return park.hasPals
    if (activeFilter === 'Off-leash') return park.leash === 'Off-leash'
    if (activeFilter === 'Not muddy') return !park.condition.toLowerCase().includes('muddy')
    if (activeFilter === 'Open now') return park.open
    return true
  })

  const currentPark = liveParkData.find(p => p.id === selectedPark?.id) ?? liveParkData[0]
  const allPalDogs = [nikoLive, ...followedDogs]
  const parkDogs = currentPark.activeDogIds
    .map(id => allPalDogs.find(d => d.id === id))
    .filter(Boolean)

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: DENVER,
      zoom: 11,
      zoomControl: false,
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map
    setTimeout(() => {
      map.invalidateSize()
      setMapReady(true)
    }, 100)

    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = {}
    }
  }, [])

  // Update markers
  const setSelected = useCallback((park) => setSelectedPark(park), [])

  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const map = mapRef.current

    // Remove old markers
    Object.values(markersRef.current).forEach(m => m.remove())
    markersRef.current = {}

    // Add markers for all parks (filtered ones visible, others hidden)
    for (const park of liveParkData) {
      if (!park.lat || !park.lng) continue
      const isVisible = filteredParks.find(p => p.id === park.id)
      if (!isVisible) continue

      const isBone = park.id === boneParkId
      const isSelected = selectedPark?.id === park.id
      const icon = makePawIcon(isBone, park.hasPals, isSelected, park.dogCount ?? 0, isJuly4)

      const marker = L.marker([park.lat, park.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : isBone ? 500 : 0,
      })
        .addTo(map)
        .on('click', () => setSelected(park))

      markersRef.current[park.id] = marker
    }
  }, [mapReady, filteredParks, boneParkId, selectedPark?.id, isJuly4]) // eslint-disable-line react-hooks/exhaustive-deps

  // GPS location
  const handleLocate = () => {
    const map = mapRef.current
    if (!map) return
    map.locate({ setView: true, maxZoom: 14 })
    map.once('locationfound', e => {
      if (userMarkerRef.current) userMarkerRef.current.remove()
      const pulse = L.divIcon({
        html: `<div style="width:16px;height:16px;border-radius:50%;background:#1D9E75;border:3px solid white;box-shadow:0 0 0 4px rgba(29,158,117,0.3)"></div>`,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })
      userMarkerRef.current = L.marker(e.latlng, { icon: pulse }).addTo(map)
    })
    map.once('locationerror', () => {
      alert('Unable to access your location. Please enable location permissions.')
    })
  }

  const openDirections = (park) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${park.lat},${park.lng}&travelmode=driving`
    window.open(url, '_blank', 'noopener')
  }

  const openGoogleMaps = (park) => {
    const q = encodeURIComponent(`${park.name} ${park.address}`)
    window.open(`https://maps.google.com/?q=${q}`, '_blank', 'noopener')
  }

  const flyTo = (park) => {
    mapRef.current?.flyTo([park.lat, park.lng], 15, { duration: 0.8 })
  }

  const todayHint = boneParkId === currentPark.id ? getDailyHint(currentPark) : null

  return (
    <div className="flex flex-col bg-gray-50" style={{ height: 'calc(100dvh - 61px)' }}>
      {/* Filter chips */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex-shrink-0 z-10 relative">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {filterChips.map(f => (
            <Chip key={f} label={f} active={activeFilter === f} onClick={() => setActiveFilter(f)} />
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative min-h-0">
        <div ref={mapContainerRef} className="absolute inset-0" />

        {/* Custom controls overlay */}
        <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-1.5">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            className="w-9 h-9 bg-white rounded-xl shadow-md border border-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg active:scale-90 transition-transform"
          >
            +
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            className="w-9 h-9 bg-white rounded-xl shadow-md border border-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg active:scale-90 transition-transform"
          >
            −
          </button>
          <button
            onClick={handleLocate}
            className="w-9 h-9 bg-white rounded-xl shadow-md border border-gray-200 flex items-center justify-center text-[#1D9E75] active:scale-90 transition-transform mt-1"
            title="My location"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom sheet */}
      <div className="bg-white rounded-t-3xl shadow-2xl border-t border-gray-100 flex-shrink-0">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        <div className="px-4 pt-1 pb-5 overflow-y-auto" style={{ maxHeight: '52vh' }}>
          {/* Park name & badges */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="font-bold text-gray-900 text-base leading-tight">{currentPark.name}</h2>
                {currentPark.id === boneParkId && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                    🦴 Bone here!
                  </span>
                )}
                {currentPark.passRequired && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                    🎟️ Pass Required
                  </span>
                )}
                {currentPark.badge && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#e8f7f2] text-[#156844] border border-[#c3e9da]">
                    ⭐ {currentPark.badge}
                  </span>
                )}
              </div>
              {/* Address */}
              {currentPark.address && (
                <p className="text-xs text-gray-400 mt-1 leading-snug">{currentPark.address}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <MapPinIcon className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span className="text-xs text-gray-500">{currentPark.distance} away</span>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">Open</span>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-2xl font-black text-gray-900">{currentPark.dogCount}</p>
              <p className="text-xs text-gray-400">dogs here</p>
            </div>
          </div>

          {/* Live weather */}
          <WeatherStrip park={currentPark} />

          {/* Condition chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            <ConditionTag label={currentPark.condition} />
            <ConditionTag label={currentPark.crowd} />
            <ConditionTag label={currentPark.leash} />
          </div>

          {/* Bone hint */}
          {todayHint && (
            <div className="mt-3 px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50 flex items-start gap-2">
              <span className="text-base flex-shrink-0">🦴</span>
              <p className="text-xs text-amber-800 font-medium leading-snug">{todayHint}</p>
            </div>
          )}

          {/* Pals at park */}
          {parkDogs.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 font-medium mb-2">Your pals here</p>
              <div className="flex gap-3">
                {parkDogs.map(dog => (
                  <div key={dog.id} className="flex flex-col items-center gap-1">
                    <DogAvatar dog={dog} size="sm" showStatus />
                    <span className="text-[10px] text-gray-600 font-medium">{dog.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Direction + map link */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => openDirections(currentPark)}
              className="flex-1 py-2.5 rounded-xl bg-[#1D9E75] text-white font-bold text-sm active:scale-95 transition-transform flex items-center justify-center gap-1.5"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path d="M12 2L4.5 9.5a7.5 7.5 0 1010.6 0z" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
              </svg>
              Get Directions
            </button>
            <button
              onClick={() => { setSelectedPark(currentPark); flyTo(currentPark) }}
              className="px-3 py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm active:scale-95 transition-transform"
            >
              📍
            </button>
            <button
              onClick={() => navigate('/checkin', { state: { parkId: currentPark.id } })}
              className="flex-1 py-2.5 rounded-xl border-2 border-[#1D9E75] text-[#1D9E75] font-bold text-sm active:scale-95 transition-transform"
            >
              Check In
            </button>
          </div>

          {/* Google Maps link */}
          <button
            onClick={() => openGoogleMaps(currentPark)}
            className="mt-2 w-full text-center text-xs text-gray-400 font-medium active:text-gray-600 transition-colors py-1"
          >
            View on Google Maps →
          </button>
        </div>
      </div>

      {lostModalDog && (
        <LostDogModal dog={lostModalDog} onClose={() => setLostModalDog(null)} />
      )}
    </div>
  )
}
