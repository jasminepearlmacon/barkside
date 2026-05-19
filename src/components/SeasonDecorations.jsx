import { useSeason } from '../context/SeasonContext'

const ITEMS = Array.from({ length: 10 }, (_, i) => i)

export default function SeasonDecorations() {
  const { theme } = useSeason()
  if (!theme.decorations) return null

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 4 }}>
      {theme.decorations === 'snowflakes' && ITEMS.map(i => (
        <span
          key={i}
          className="absolute select-none text-white/60"
          style={{
            left: `${(i * 11 + 4) % 98}%`,
            top: '-2rem',
            fontSize: `${10 + (i % 4) * 4}px`,
            animation: `season-fall ${4 + i * 0.6}s linear ${i * 0.5}s infinite`,
          }}
        >❄</span>
      ))}

      {theme.decorations === 'bats' && ITEMS.map(i => (
        <span
          key={i}
          className="absolute select-none"
          style={{
            left: `${(i * 13 + 2) % 92}%`,
            top: `${(i * 7 + 5) % 55}%`,
            fontSize: '15px',
            opacity: 0.45,
            animation: `season-bat ${5 + i * 0.4}s ease-in-out ${i * 0.35}s infinite`,
          }}
        >🦇</span>
      ))}

      {theme.decorations === 'hearts' && ITEMS.map(i => (
        <span
          key={i}
          className="absolute select-none"
          style={{
            left: `${(i * 10 + 6) % 92}%`,
            bottom: '-2rem',
            fontSize: `${10 + (i % 3) * 4}px`,
            opacity: 0.55,
            animation: `season-rise ${3.5 + i * 0.5}s ease-in ${i * 0.45}s infinite`,
          }}
        >💕</span>
      ))}

      {theme.decorations === 'stars' && ITEMS.map(i => (
        <span
          key={i}
          className="absolute select-none"
          style={{
            left: `${(i * 9 + 3) % 95}%`,
            top: `${(i * 8 + 10) % 65}%`,
            fontSize: `${8 + (i % 4) * 3}px`,
            opacity: 0.5,
            animation: `season-twinkle ${2 + i * 0.3}s ease-in-out ${i * 0.2}s infinite`,
          }}
        >⭐</span>
      ))}
    </div>
  )
}
