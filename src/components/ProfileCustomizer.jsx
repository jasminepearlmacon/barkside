import { useState } from 'react'
import { profileThemes, profileOverlays, accentColors } from '../utils/season'
import DogAvatar from './DogAvatar'

// Quick layout templates — one-tap apply all settings at once
const QUICK_LAYOUTS = [
  { name: 'Minimal',      theme: 'classic',          overlay: null,            accentColor: '#1D9E75', profileEmoji: '🐾' },
  { name: 'Loud & Proud', theme: 'rainbow',           overlay: 'paw-overlay',   accentColor: '#ec4899', profileEmoji: '⭐' },
  { name: 'Vintage',      theme: 'sunset',            overlay: 'dot-overlay',   accentColor: '#d97706', profileEmoji: '🦴' },
  { name: 'Rocky Mtn',   theme: 'mountains',         overlay: 'paw-overlay',   accentColor: '#0284c7', profileEmoji: null },
  { name: 'Night Sky',    theme: 'galaxy',            overlay: 'star-overlay',  accentColor: '#7c3aed', profileEmoji: '⭐' },
  { name: 'Park Day',     theme: 'park-scene',        overlay: null,            accentColor: '#166534', profileEmoji: '🐾' },
  { name: 'Cotton Candy', theme: 'cotton-candy',      overlay: 'heart-overlay', accentColor: '#ec4899', profileEmoji: '💛' },
  { name: 'Snowy',        theme: 'snow',              overlay: 'sparkle-overlay', accentColor: '#0284c7', profileEmoji: null },
]

// Ordered category display
const CATEGORY_ORDER = ['Classic', 'Solid', 'Gradient', 'Nature', 'Fun', 'Dog', 'Seasonal']

const PROFILE_EMOJIS = ['🐾', '⭐', '🏅', '🦴', '🌀', '💛', '🔥', '👑', '🎯', '💎', '🐶', '🎾', '🏆', '🌟']

// Build category → [key, theme] map
const byCategory = CATEGORY_ORDER.reduce((acc, cat) => {
  acc[cat] = Object.entries(profileThemes).filter(([, t]) => t.category === cat)
  return acc
}, {})

function PreviewStrip({ dog, themeKey, overlayKey, accentColor, profileEmoji }) {
  const theme = profileThemes[themeKey] ?? profileThemes.classic
  const overlay = overlayKey ? profileOverlays[overlayKey] : null

  return (
    <div
      className="mx-4 mb-3 rounded-2xl overflow-hidden shadow-sm border border-black/10 relative"
      style={{ height: 88, ...theme.style }}
    >
      {overlay && (
        <div className="absolute inset-0 pointer-events-none" style={overlay.style} />
      )}
      <div className="relative z-10 flex items-center gap-3 px-4 h-full">
        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/60 shadow flex-shrink-0 bg-gray-200">
          <DogAvatar dog={dog} size="md" />
        </div>
        <div>
          <p className="font-black text-gray-900 text-sm drop-shadow-sm">
            {dog.name}{profileEmoji ? ` ${profileEmoji}` : ''}
          </p>
          <p className="text-xs text-gray-700/80">{dog.breed}</p>
          <div className="mt-1 w-6 h-1.5 rounded-full" style={{ background: accentColor }} />
        </div>
        <div className="ml-auto text-[10px] font-semibold px-2 py-1 rounded-full bg-white/60 text-gray-700">
          Preview
        </div>
      </div>
    </div>
  )
}

export default function ProfileCustomizer({ dog, current, onSave, onClose }) {
  const [themeKey, setThemeKey] = useState(current.theme ?? 'classic')
  const [overlayKey, setOverlayKey] = useState(current.overlay ?? null)
  const [accentColor, setAccentColor] = useState(current.accentColor ?? '#1D9E75')
  const [profileEmoji, setProfileEmoji] = useState(current.profileEmoji ?? null)
  const [activeCategory, setActiveCategory] = useState('Classic')

  const handleSave = () => {
    onSave({ theme: themeKey, overlay: overlayKey, accentColor, profileEmoji })
  }

  const applyLayout = (layout) => {
    setThemeKey(layout.theme)
    setOverlayKey(layout.overlay)
    setAccentColor(layout.accentColor)
    setProfileEmoji(layout.profileEmoji)
    setActiveCategory(profileThemes[layout.theme]?.category ?? 'Classic')
  }

  const themesInCategory = byCategory[activeCategory] ?? []

  return (
    <div className="fixed inset-0 z-[200] bg-gray-50 flex flex-col" style={{ maxWidth: 390, margin: '0 auto' }}>
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button onClick={onClose} className="p-1 -ml-1 text-gray-500 text-xl font-light">×</button>
        <h2 className="font-black text-gray-900 text-base flex-1">Customize Profile 🎨</h2>
        <button
          onClick={handleSave}
          className="px-4 py-1.5 rounded-xl font-bold text-sm text-white active:scale-95 transition-transform"
          style={{ background: '#1D9E75' }}
        >
          Save
        </button>
      </div>

      {/* Live preview */}
      <div className="bg-white pt-3 pb-1 flex-shrink-0">
        <PreviewStrip
          dog={dog}
          themeKey={themeKey}
          overlayKey={overlayKey}
          accentColor={accentColor}
          profileEmoji={profileEmoji}
        />
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">

        {/* ── Quick Layouts ── */}
        <div className="bg-white mt-2 px-4 py-3">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">Quick Layouts</p>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {QUICK_LAYOUTS.map(layout => {
              const t = profileThemes[layout.theme]
              const ov = layout.overlay ? profileOverlays[layout.overlay] : null
              const isActive =
                themeKey === layout.theme &&
                overlayKey === layout.overlay &&
                accentColor === layout.accentColor &&
                profileEmoji === layout.profileEmoji
              return (
                <button
                  key={layout.name}
                  onClick={() => applyLayout(layout)}
                  className="flex-shrink-0 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
                >
                  <div
                    className="relative overflow-hidden rounded-xl border-2 transition-all"
                    style={{
                      width: 64,
                      height: 88,
                      ...t.style,
                      borderColor: isActive ? layout.accentColor : 'rgba(0,0,0,0.08)',
                      boxShadow: isActive ? `0 0 0 1px ${layout.accentColor}` : 'none',
                    }}
                  >
                    {ov && (
                      <div className="absolute inset-0 pointer-events-none" style={ov.style} />
                    )}
                    {/* Mini avatar — user's own dog photo */}
                    <div className="relative z-10 flex flex-col items-center pt-2.5">
                      <div
                        className="rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                        style={{
                          width: 36, height: 36,
                          border: `2px solid ${layout.accentColor}`,
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        }}
                      >
                        <DogAvatar dog={dog} size="sm" />
                      </div>
                      <div className="mt-1 w-5 h-1 rounded-full" style={{ background: layout.accentColor }} />
                      <div className="mt-0.5 w-8 h-1.5 rounded-full bg-white/60" />
                    </div>
                    {isActive && (
                      <div className="absolute inset-0 bg-black/20 flex items-end justify-center pb-1.5">
                        <span className="text-white text-[10px] font-black">✓ Active</span>
                      </div>
                    )}
                  </div>
                  <span
                    className="text-[10px] font-semibold text-center w-16 leading-tight"
                    style={{ color: isActive ? layout.accentColor : '#6b7280' }}
                  >
                    {layout.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Accent color ── */}
        <div className="bg-white mt-2 px-4 py-3">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Accent Color</p>
          <div className="flex gap-2.5 flex-wrap">
            {accentColors.map(c => (
              <button
                key={c.value}
                onClick={() => setAccentColor(c.value)}
                className="w-8 h-8 rounded-full border-4 transition-all"
                style={{
                  background: c.value,
                  borderColor: accentColor === c.value ? '#111' : 'transparent',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                  transform: accentColor === c.value ? 'scale(1.18)' : 'scale(1)',
                }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* ── Profile emoji ── */}
        <div className="bg-white mt-2 px-4 py-3">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Profile Emoji</p>
          <div className="flex flex-wrap gap-2">
            {PROFILE_EMOJIS.map(e => (
              <button
                key={e}
                onClick={() => setProfileEmoji(profileEmoji === e ? null : e)}
                className={`text-xl p-2 rounded-xl border-2 transition-all ${profileEmoji === e ? 'border-[#1D9E75] bg-[#e8f7f2]' : 'border-gray-100 bg-gray-50'}`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* ── Background section ── */}
        <div className="mt-2">
          {/* Category tabs */}
          <div className="bg-white border-b border-gray-100 px-4 py-2">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Background</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {CATEGORY_ORDER.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    activeCategory === cat ? 'bg-[#1D9E75] text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Background grid */}
          <div className="bg-white px-4 pt-3 pb-2">
            <div className="grid grid-cols-5 gap-2">
              {themesInCategory.map(([key, t]) => (
                <button
                  key={key}
                  onClick={() => setThemeKey(key)}
                  className="relative overflow-hidden rounded-xl border-2 transition-all"
                  style={{
                    height: 52,
                    ...t.style,
                    borderColor: themeKey === key ? '#1D9E75' : 'rgba(0,0,0,0.06)',
                    transform: themeKey === key ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: themeKey === key ? '0 0 0 1px #1D9E75' : 'none',
                  }}
                >
                  {themeKey === key && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <span className="text-white font-black text-sm drop-shadow">✓</span>
                    </div>
                  )}
                  <span
                    className="absolute bottom-0 inset-x-0 text-[7px] text-center font-semibold leading-tight truncate px-0.5 py-0.5"
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      color: 'white',
                      backdropFilter: 'blur(2px)',
                    }}
                  >
                    {t.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Overlay patterns ── */}
        <div className="bg-white mt-2 px-4 py-3 mb-4">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Overlay Pattern</p>
          <div className="flex flex-wrap gap-2">
            {/* None option */}
            <button
              onClick={() => setOverlayKey(null)}
              className={`px-3 py-2 rounded-full text-xs font-semibold border-2 transition-all ${
                overlayKey === null ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]' : 'border-gray-200 text-gray-600'
              }`}
            >
              ✕ None
            </button>
            {Object.entries(profileOverlays).map(([key, ov]) => (
              <button
                key={key}
                onClick={() => setOverlayKey(overlayKey === key ? null : key)}
                className={`px-3 py-2 rounded-full text-xs font-semibold border-2 transition-all ${
                  overlayKey === key ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]' : 'border-gray-200 text-gray-600'
                }`}
              >
                {ov.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
