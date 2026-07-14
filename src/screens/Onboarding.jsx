import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import splashBg from '../splash-bg.png'
import nikoImg from '../niko-logo.png'
import { parks } from '../data/sample'
import { profileThemes, profileOverlays, accentColors } from '../utils/season'
import { useApp } from '../context/AppContext'

const PERSONALITY_TAGS = [
  'Playful', 'Friendly', 'Shy at first', 'High energy',
  'Chill', 'Loves fetch', 'Water lover', 'Cuddle bug',
  'Good with kids', 'Gentle giant', 'Zoomies expert',
  'Social butterfly', 'Selective with dogs', 'Senior pup', 'Puppy energy',
]

const BREED_CHIPS = [
  'Golden Retriever', 'Labrador', 'Doodle', 'German Shepherd',
  'Husky', 'Poodle', 'Beagle', 'Corgi',
]

// Top parks for quick selection
const FEATURED_PARKS = parks.slice(0, 14).map(p => ({ id: p.id, name: p.name }))

const PLAYFAIR = { fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }

function ProgressDots({ step, total }) {
  return (
    <div className="flex gap-1.5 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="rounded-full transition-all duration-300"
          style={{
            width: i === step ? 20 : 6,
            height: 6,
            background: i === step ? '#F5A623' : 'rgba(255,255,255,0.35)',
          }}
        />
      ))}
    </div>
  )
}

// ─── Step 1: Welcome ─────────────────────────────────────────────────────────
function StepWelcome({ onNext, onSignIn }) {
  return (
    <div className="flex flex-col h-full">
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '55%',
          background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.5) 45%, transparent 100%)',
          zIndex: 1,
        }}
      />
      <div className="flex-1" />
      <div className="relative px-8 pb-12 text-center" style={{ zIndex: 2 }}>
        <h1
          style={{
            ...PLAYFAIR,
            fontSize: '2.6rem',
            fontWeight: 700,
            color: '#F5A623',
            textShadow: '0 2px 16px rgba(0,0,0,0.5)',
            lineHeight: 1.15,
          }}
        >
          Welcome to Barkside
        </h1>
        <button
          onClick={onNext}
          className="mx-auto block w-full max-w-[220px] py-3 rounded-2xl font-bold text-base text-white shadow-lg active:scale-95 transition-transform"
          style={{ background: '#1D9E75' }}
        >
          Get started
        </button>
        <button
          onClick={onSignIn}
          className="mt-4 text-white/50 text-sm active:text-white/80 transition-colors"
        >
          Already have an account? <span className="underline underline-offset-2">Sign in</span>
        </button>
      </div>
    </div>
  )
}

// ─── Sign In ──────────────────────────────────────────────────────────────────
function SignInSheet({ onSuccess, onBack }) {
  const { userAccount, completeOnboarding, sessionSignIn, myDogProfile, onboardingComplete } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [staySignedIn, setStaySignedIn] = useState(true)
  const [error, setError] = useState(null)

  const handleSignIn = () => {
    setError(null)
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    if (userAccount) {
      if (email.trim().toLowerCase() !== userAccount.email.toLowerCase()) {
        setError('No account found with that email.')
        return
      }
    }
    if (staySignedIn) {
      // Persist to localStorage — stays signed in across browser restarts
      if (!onboardingComplete) {
        completeOnboarding(myDogProfile ?? { name: 'My Dog', breed: '', age: 1, sex: 'male', personality: [], homeParkIds: [] })
      }
    } else {
      // Session only — clears when the tab closes
      sessionSignIn()
    }
    onSuccess()
  }

  return (
    <div className="flex flex-col h-full px-5 pt-6 pb-8">
      <button onClick={onBack} className="text-gray-400 text-sm font-medium self-start mb-6">← Back</button>
      <h2 className="text-2xl font-black text-gray-900 mb-1">Welcome back 🐾</h2>
      <p className="text-sm text-gray-500 mb-6">Sign in to your Barkside account</p>

      <label className="block mb-4">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Email</span>
        <input
          type="email"
          value={email}
          onChange={e => { setEmail(e.target.value); setError(null) }}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30"
        />
      </label>

      <label className="block mb-2">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Password</span>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setError(null) }}
            placeholder="Your password"
            autoComplete="current-password"
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30"
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </label>

      <div className="flex items-center justify-between mb-6">
        <button className="text-xs text-[#1D9E75] font-semibold">Forgot password?</button>
        <button
          type="button"
          onClick={() => setStaySignedIn(v => !v)}
          className="flex items-center gap-2 text-sm text-gray-600"
        >
          <div
            className="w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-0.5"
            style={{ background: staySignedIn ? '#1D9E75' : '#D1D5DB' }}
          >
            <div
              className="w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
              style={{ transform: staySignedIn ? 'translateX(20px)' : 'translateX(0)' }}
            />
          </div>
          <span className="text-xs font-semibold text-gray-600">Stay signed in</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      <div className="flex-1" />

      <button
        onClick={handleSignIn}
        className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
        style={{ background: '#1D9E75' }}
      >
        Sign in
      </button>
      <p className="text-center text-xs text-gray-400 mt-4">
        Don't have an account?{' '}
        <button onClick={onBack} className="text-[#1D9E75] font-semibold">Sign up</button>
      </p>
    </div>
  )
}

// ─── Step 2: Create Account ───────────────────────────────────────────────────
function StepAccount({ data, onChange, onNext }) {
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!data.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = 'Enter a valid email'
    if (!data.username.trim()) e.username = 'Username is required'
    else if (data.username.length < 3) e.username = 'At least 3 characters'
    else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) e.username = 'Letters, numbers, and _ only'
    if (!data.password) e.password = 'Password is required'
    else if (data.password.length < 8) e.password = 'At least 8 characters'
    if (data.password !== data.confirmPassword) e.confirmPassword = "Passwords don't match"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => { if (validate()) onNext() }

  const field = (label, key, type = 'text', placeholder = '') => (
    <label className="block mb-4">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">{label}</span>
      <div className="relative">
        <input
          type={key === 'password' || key === 'confirmPassword' ? (showPassword ? 'text' : 'password') : type}
          value={data[key]}
          onChange={e => { onChange({ [key]: e.target.value }); setErrors(prev => ({ ...prev, [key]: null })) }}
          placeholder={placeholder}
          autoComplete={key === 'email' ? 'email' : key === 'username' ? 'username' : 'off'}
          className={`w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 transition ${errors[key] ? 'ring-2 ring-red-300' : 'focus:ring-[#1D9E75]/30'}`}
        />
        {(key === 'password' || key === 'confirmPassword') && key === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
    </label>
  )

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
        <h2 className="text-xl font-black text-gray-900 mb-1">Create your account</h2>
        <p className="text-sm text-gray-500 mb-5">Your login details — keep these safe 🔒</p>
        {field('Email', 'email', 'email', 'you@example.com')}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Username</span>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">@</span>
            <input
              type="text"
              value={data.username}
              onChange={e => { onChange({ username: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') }); setErrors(prev => ({ ...prev, username: null })) }}
              placeholder="coolpawrent"
              autoComplete="username"
              className={`w-full pl-8 pr-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 transition ${errors.username ? 'ring-2 ring-red-300' : 'focus:ring-[#1D9E75]/30'}`}
            />
          </div>
          {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username}</p>}
        </label>
        {field('Password', 'password', 'password', 'Min. 8 characters')}
        {field('Confirm Password', 'confirmPassword', 'password', 'Repeat your password')}
        <p className="text-[11px] text-gray-400 mt-2">
          By continuing you agree to Barkside's Terms of Service and Privacy Policy.
        </p>
      </div>
      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={handleNext}
          className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
          style={{ background: '#1D9E75' }}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Step 3: Add your dog ─────────────────────────────────────────────────────
function StepAddDog({ data, onChange, onNext }) {
  const photoInputRef = useRef(null)

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onChange({ photo: ev.target.result })
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
        <h2 className="text-xl font-black text-gray-900 mb-1">Tell us about your pup! 🐾</h2>
        <p className="text-sm text-gray-500 mb-5">Your pup's profile on Barkside</p>

        {/* Photo upload */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => photoInputRef.current?.click()}
            className="relative w-24 h-24 rounded-full border-4 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 active:scale-95 transition-transform overflow-hidden"
          >
            {data.photo ? (
              <img src={data.photo} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">📷</span>
                <span className="text-[10px] text-gray-400 font-medium">Add photo</span>
              </div>
            )}
          </button>
          <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>

        {/* Name */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Dog's name *</span>
          <input
            value={data.name}
            onChange={e => onChange({ name: e.target.value })}
            autoComplete="off"
            placeholder="e.g. Biscuit"
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30"
          />
        </label>

        {/* Breed */}
        <label className="block mb-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Breed</span>
          <input
            value={data.breed}
            onChange={e => onChange({ breed: e.target.value })}
            placeholder="e.g. Golden Retriever"
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#1D9E75]/30"
          />
        </label>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {BREED_CHIPS.map(b => (
            <button
              key={b}
              onClick={() => onChange({ breed: b })}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                data.breed === b ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75] font-semibold' : 'border-gray-200 text-gray-500'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Age & Sex */}
        <div className="flex gap-3 mb-4">
          <label className="flex-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Age (years)</span>
            <select
              value={data.age}
              onChange={e => onChange({ age: Number(e.target.value) })}
              className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 outline-none"
            >
              {[...Array(20)].map((_, i) => (
                <option key={i} value={i + 1}>{i + 1} yr{i > 0 ? 's' : ''}</option>
              ))}
            </select>
          </label>
          <div className="flex-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Sex</span>
            <div className="flex rounded-xl overflow-hidden border border-gray-200">
              {['male', 'female'].map(s => (
                <button
                  key={s}
                  onClick={() => onChange({ sex: s })}
                  className={`flex-1 py-3 text-sm font-semibold capitalize transition-colors ${
                    data.sex === s ? 'bg-[#1D9E75] text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {s === 'male' ? '♂ Male' : '♀ Female'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Birthday */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">🎂 Birthday <span className="font-normal text-gray-400">(optional)</span></span>
          <input
            type="date"
            value={data.birthday}
            onChange={e => onChange({ birthday: e.target.value })}
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 outline-none"
          />
        </label>

        {/* Gotcha Day */}
        <label className="block mb-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">🏠 Gotcha Day <span className="font-normal text-gray-400">(optional)</span></span>
          <p className="text-[11px] text-gray-400 mb-1.5">Adopted? Add your gotcha day for a yearly celebration! 🏠</p>
          <input
            type="date"
            value={data.gotchaDay}
            onChange={e => onChange({ gotchaDay: e.target.value })}
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-800 outline-none"
          />
        </label>
      </div>

      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={onNext}
          disabled={!data.name.trim()}
          className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95 disabled:opacity-40"
          style={{ background: '#1D9E75' }}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Step 3: Personality Tags ─────────────────────────────────────────────────
function StepPersonality({ selected, onToggle, onNext }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
        <h2 className="text-xl font-black text-gray-900 mb-1">What's your pup like? 🐾</h2>
        <p className="text-sm text-gray-500 mb-5">Pick all that apply</p>
        <div className="flex flex-wrap gap-2">
          {PERSONALITY_TAGS.map(tag => {
            const on = selected.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => onToggle(tag)}
                className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all active:scale-95 ${
                  on
                    ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]'
                    : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {on ? '✓ ' : ''}{tag}
              </button>
            )
          })}
        </div>
      </div>
      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
          style={{ background: '#1D9E75' }}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Step 4: Pick Parks ───────────────────────────────────────────────────────
function StepParks({ selected, onToggle, onNext }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
        <h2 className="text-xl font-black text-gray-900 mb-1">Which parks do you visit? 📍</h2>
        <p className="text-sm text-gray-500 mb-4">Select your regular spots</p>
        <div className="flex flex-col gap-2">
          {FEATURED_PARKS.map(park => {
            const on = selected.includes(park.id)
            return (
              <button
                key={park.id}
                onClick={() => onToggle(park.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all active:scale-[0.98] ${
                  on ? 'border-[#1D9E75] bg-[#e8f7f2]' : 'border-gray-100 bg-white'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${on ? 'bg-[#1D9E75]' : 'bg-gray-100'}`}>
                  <span className="text-base">{on ? '✓' : '🌳'}</span>
                </div>
                <span className={`text-sm font-semibold ${on ? 'text-[#1D9E75]' : 'text-gray-800'}`}>{park.name}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
          style={{ background: '#1D9E75' }}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Step 5: Customize Profile ────────────────────────────────────────────────
const PROFILE_EMOJIS = ['🐾', '⭐', '🏅', '🦴', '🌀', '💛', '🔥', '👑', '🎯', '💎']

// Curated selection for onboarding (most visually interesting across categories)
const ONBOARDING_THEMES = [
  'classic', 'cotton-candy', 'rainbow', 'aurora', 'neon-lights',
  'galaxy', 'watermelon', 'mermaid', 'golden-hour', 'mountain-sunset',
  'tie-dye', 'pink-camo', 'red-plaid', 'paw-prints', 'park-scene',
]

function StepCustomize({ data, onChange, onNext }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
        <h2 className="text-xl font-black text-gray-900 mb-1">Make it yours! 🎨</h2>
        <p className="text-sm text-gray-500 mb-4">Customize how your profile looks — you can always change it later</p>

        {/* Accent color */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Accent Color</p>
        <div className="flex gap-3 flex-wrap mb-4">
          {accentColors.map(c => (
            <button
              key={c.value}
              onClick={() => onChange({ accentColor: c.value })}
              className="w-9 h-9 rounded-full border-4 transition-all"
              style={{
                background: c.value,
                borderColor: data.accentColor === c.value ? '#111' : 'white',
                transform: data.accentColor === c.value ? 'scale(1.15)' : 'scale(1)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
              }}
              title={c.name}
            />
          ))}
        </div>

        {/* Profile emoji */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Profile Emoji</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {PROFILE_EMOJIS.map(e => (
            <button
              key={e}
              onClick={() => onChange({ profileEmoji: data.profileEmoji === e ? null : e })}
              className={`text-xl p-2 rounded-xl border-2 transition-all ${data.profileEmoji === e ? 'border-[#1D9E75] bg-[#e8f7f2]' : 'border-gray-100'}`}
            >
              {e}
            </button>
          ))}
        </div>

        {/* Background theme (curated picks) */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Profile Background</p>
        <div className="grid grid-cols-5 gap-2 mb-4">
          {ONBOARDING_THEMES.map(key => {
            const t = profileThemes[key]
            if (!t) return null
            return (
              <button
                key={key}
                onClick={() => onChange({ theme: key })}
                className="relative h-12 rounded-xl border-2 overflow-hidden transition-all"
                style={{
                  ...t.style,
                  borderColor: data.theme === key ? '#1D9E75' : 'rgba(0,0,0,0.06)',
                  transform: data.theme === key ? 'scale(1.08)' : 'scale(1)',
                }}
                title={t.name}
              >
                {data.theme === key && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <span className="text-white font-black text-sm">✓</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Overlay pattern */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Overlay Pattern <span className="font-normal text-gray-400">(optional)</span></p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onChange({ overlay: null })}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${!data.overlay ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]' : 'border-gray-200 text-gray-600'}`}
          >
            ✕ None
          </button>
          {Object.entries(profileOverlays).map(([key, ov]) => (
            <button
              key={key}
              onClick={() => onChange({ overlay: data.overlay === key ? null : key })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${data.overlay === key ? 'border-[#1D9E75] bg-[#e8f7f2] text-[#1D9E75]' : 'border-gray-200 text-gray-600'}`}
            >
              {ov.name}
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
          style={{ background: '#1D9E75' }}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Step 6: Meet Niko ────────────────────────────────────────────────────────
const NIKO_PERSONALITY = [
  "Denver's OG pup", 'Welcomes everyone', 'Mini husky energy',
  'Snow obsessed', 'Photogenic',
]

function StepMeetNiko({ dogName, onFinish }) {
  const [confetti, setConfetti] = useState(false)

  const handleFinish = () => {
    setConfetti(true)
    setTimeout(onFinish, 800)
  }

  // If the user also named their dog "Niko", avoid "Niko is Niko's best friend"
  const pupLabel = dogName && dogName.trim().toLowerCase() !== 'niko'
    ? dogName.trim()
    : 'your pup'

  return (
    <div className="flex flex-col items-center h-full px-6 pt-4 pb-8 text-center overflow-y-auto">
      {/* Niko photo + star badge */}
      <div className="relative mb-4">
        <div className="w-28 h-28 rounded-full border-4 border-yellow-300 overflow-hidden shadow-xl">
          <img src={nikoImg} alt="Niko" className="w-full h-full object-cover" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-yellow-400 rounded-full flex items-center justify-center text-lg border-2 border-white shadow">
          ⭐
        </div>
      </div>

      <h2 className="text-2xl font-black text-gray-900 mb-2">Meet Niko 🐾</h2>
      <p className="text-sm text-gray-500 leading-relaxed mb-4">
        Denver's founding park pup. He's automatically your dog's first friend.
      </p>

      {/* Niko personality tags */}
      <div className="flex flex-wrap justify-center gap-1.5 mb-5">
        {NIKO_PERSONALITY.map(tag => (
          <span key={tag} className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#e8f7f2] text-[#1D9E75] border border-[#c3e9da]">
            {tag}
          </span>
        ))}
      </div>

      {/* Best Friends announcement */}
      <div className={`w-full py-4 px-5 rounded-2xl bg-yellow-50 border-2 border-yellow-200 mb-6 transition-all duration-500 ${confetti ? 'scale-105' : 'scale-100'}`}>
        <div className="text-3xl mb-2">{confetti ? '🎉' : '💛'}</div>
        <p className="font-black text-gray-900 text-base">
          {pupLabel} & Niko are now friends 💛
        </p>
        <p className="text-xs text-gray-500 mt-1">First of many Denver park days together 🐾</p>
      </div>

      <button
        onClick={handleFinish}
        className="w-full py-4 rounded-2xl font-black text-white text-base transition-all active:scale-95"
        style={{ background: '#1D9E75' }}
      >
        Start exploring! 🐾
      </button>
    </div>
  )
}

// ─── Main Onboarding component ────────────────────────────────────────────────
const STEPS = ['welcome', 'account', 'dog', 'personality', 'parks', 'customize', 'niko']

export default function Onboarding() {
  const { completeOnboarding, setDogPhoto, setProfileCustomization } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [signingIn, setSigningIn] = useState(false)

  // Account data
  const [accountData, setAccountData] = useState({
    email: '', username: '', password: '', confirmPassword: '',
  })

  // Dog data
  const [dogData, setDogData] = useState({
    name: '', breed: '', age: 1, sex: 'male',
    birthday: '', gotchaDay: '', photo: null,
  })
  const [personality, setPersonality] = useState([])
  const [selectedParks, setSelectedParks] = useState([])
  const [customization, setCustomization] = useState({
    profileEmoji: null, accentColor: '#1D9E75', theme: 'classic', overlay: null,
  })

  const updateAccount = (patch) => setAccountData(prev => ({ ...prev, ...patch }))
  const updateDog = (patch) => setDogData(prev => ({ ...prev, ...patch }))
  const updateCustom = (patch) => setCustomization(prev => ({ ...prev, ...patch }))

  const togglePersonality = (tag) =>
    setPersonality(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  const togglePark = (id) =>
    setSelectedParks(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id])

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1))

  const finish = () => {
    // Build the dog profile
    const birthdayMD = dogData.birthday
      ? `${String(new Date(dogData.birthday).getMonth() + 1).padStart(2, '0')}-${String(new Date(dogData.birthday).getDate() + 1).padStart(2, '0')}`
      : null
    const gotchaMD = dogData.gotchaDay
      ? `${String(new Date(dogData.gotchaDay).getMonth() + 1).padStart(2, '0')}-${String(new Date(dogData.gotchaDay).getDate() + 1).padStart(2, '0')}`
      : null

    const profile = {
      name: dogData.name.trim() || 'My Dog',
      breed: dogData.breed.trim() || 'Mixed breed',
      age: dogData.age,
      sex: dogData.sex,
      birthday: birthdayMD,
      gotchaDay: gotchaMD,
      personality: personality.map(label => ({ label, type: 'positive' })),
      homeParkIds: selectedParks,
      profileEmoji: customization.profileEmoji,
      accentColor: customization.accentColor,
      theme: customization.theme,
    }

    const account = {
      email: accountData.email.trim(),
      username: accountData.username.trim(),
    }
    completeOnboarding(profile, account)

    // Apply photo and customizations to the existing systems
    if (dogData.photo) {
      setDogPhoto('me', dogData.photo)
    }
    setProfileCustomization('me', {
      profileEmoji: customization.profileEmoji,
      accentColor: customization.accentColor,
      theme: customization.theme,
      overlay: customization.overlay,
    })

    navigate('/home', { replace: true })
  }

  const isWelcome = step === 0
  const isNiko = step === STEPS.length - 1
  const showBg = (isWelcome && !signingIn) || isNiko

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-gray-200">
      <div
        className="w-full max-w-[390px] flex flex-col relative overflow-hidden"
        style={{ height: '100dvh' }}
      >
        {showBg && (
          <img
            src={splashBg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            draggable="false"
          />
        )}

        {!showBg && (
          <div className="absolute inset-0 bg-gray-50" />
        )}

        <div className="relative z-10 flex flex-col h-full">
          {/* Sign-in mode */}
          {signingIn && (
            <SignInSheet
              onSuccess={() => navigate('/home', { replace: true })}
              onBack={() => setSigningIn(false)}
            />
          )}

          {/* Normal onboarding flow */}
          {!signingIn && (
            <>
              {!isWelcome && (
                <div className={`px-5 pt-4 pb-3 ${isNiko ? '' : 'bg-white border-b border-gray-100'}`}>
                  {!isNiko && (
                    <div className="flex items-center justify-between mb-3">
                      {step > 1 ? (
                        <button onClick={() => setStep(s => s - 1)} className="text-gray-400 text-sm font-medium p-1">
                          ← Back
                        </button>
                      ) : <div />}
                      <span className="text-xs text-gray-400 font-medium">{step} of {STEPS.length - 2}</span>
                    </div>
                  )}
                  <ProgressDots step={step - 1} total={STEPS.length - 1} />
                </div>
              )}

              <div className="flex-1 overflow-hidden flex flex-col">
                {step === 0 && <StepWelcome onNext={next} onSignIn={() => setSigningIn(true)} />}
                {step === 1 && <StepAccount data={accountData} onChange={updateAccount} onNext={next} />}
                {step === 2 && <StepAddDog data={dogData} onChange={updateDog} onNext={next} />}
                {step === 3 && <StepPersonality selected={personality} onToggle={togglePersonality} onNext={next} />}
                {step === 4 && <StepParks selected={selectedParks} onToggle={togglePark} onNext={next} />}
                {step === 5 && <StepCustomize data={customization} onChange={updateCustom} onNext={next} />}
                {step === 6 && <StepMeetNiko dogName={dogData.name} onFinish={finish} />}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
