import { useState, useCallback, useEffect } from 'react'
import { useApp } from '../context/AppContext'

function PawPrintIcon({ filled, className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
      {/* Main pad */}
      <ellipse cx="12" cy="16" rx="4.5" ry="3.5" />
      {/* Toe beans */}
      <ellipse cx="6.5" cy="10.5" rx="1.8" ry="2.2" />
      <ellipse cx="17.5" cy="10.5" rx="1.8" ry="2.2" />
      <ellipse cx="9"   cy="7.5"  rx="1.8" ry="2.2" />
      <ellipse cx="15"  cy="7.5"  rx="1.8" ry="2.2" />
    </svg>
  )
}

export default function BarkButton({ dogId, baseCount, size = 'md', showCount = true }) {
  const { barkState, toggleBark, initBark } = useApp()

  useEffect(() => {
    initBark(dogId, baseCount ?? 0)
  }, [dogId, baseCount, initBark])

  const state = barkState[dogId] ?? { count: baseCount ?? 0, barked: false }
  const [animating, setAnimating] = useState(false)
  const [showWoof, setShowWoof] = useState(false)

  const handleBark = useCallback((e) => {
    e.stopPropagation()
    toggleBark(dogId, baseCount ?? 0)
    if (!state.barked) {
      setAnimating(true)
      setShowWoof(true)
      setTimeout(() => setAnimating(false), 350)
      setTimeout(() => setShowWoof(false), 700)
    }
  }, [dogId, baseCount, state.barked, toggleBark])

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    <button
      onClick={handleBark}
      className={`relative flex items-center gap-1.5 font-medium transition-colors select-none ${
        state.barked ? 'text-[#1D9E75]' : 'text-gray-400 hover:text-[#1D9E75]'
      }`}
    >
      {/* Floating woof */}
      {showWoof && (
        <span
          className="absolute -top-6 left-0 text-[11px] font-black text-[#1D9E75] pointer-events-none animate-woof-float"
          style={{ whiteSpace: 'nowrap' }}
        >
          woof!
        </span>
      )}
      <PawPrintIcon
        filled={state.barked}
        className={`${iconSize} ${animating ? 'animate-woof-pop' : ''} transition-transform`}
      />
      {showCount && <span className={textSize}>{state.count}</span>}
    </button>
  )
}
