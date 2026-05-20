import { useSeason } from '../context/SeasonContext'

const ITEMS = Array.from({ length: 10 }, (_, i) => i)
const FIREWORK_COLORS = ['#ff4136', '#0074d9', '#ffffff', '#ffdc00', '#ff69b4', '#7fdbff']
const CONFETTI_SHAPES = ['■', '●', '▲', '◆', '★']
const GOLD_PALETTE = ['#d4af37', '#ffd700', '#c0c0c0', '#b8860b', '#fffacd']

export default function SeasonDecorations() {
  const { theme } = useSeason()
  if (!theme.decorations) return null

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 4 }}>

      {theme.decorations === 'snowflakes' && ITEMS.map(i => (
        <span key={i} className="absolute select-none text-white/60" style={{
          left: `${(i * 11 + 4) % 98}%`, top: '-2rem',
          fontSize: `${10 + (i % 4) * 4}px`,
          animation: `season-fall ${4 + i * 0.6}s linear ${i * 0.5}s infinite`,
        }}>❄</span>
      ))}

      {theme.decorations === 'bats' && ITEMS.map(i => (
        <span key={i} className="absolute select-none" style={{
          left: `${(i * 13 + 2) % 92}%`, top: `${(i * 7 + 5) % 55}%`,
          fontSize: '15px', opacity: 0.45,
          animation: `season-bat ${5 + i * 0.4}s ease-in-out ${i * 0.35}s infinite`,
        }}>🦇</span>
      ))}

      {theme.decorations === 'hearts' && ITEMS.map(i => (
        <span key={i} className="absolute select-none" style={{
          left: `${(i * 10 + 6) % 92}%`, bottom: '-2rem',
          fontSize: `${10 + (i % 3) * 4}px`, opacity: 0.55,
          animation: `season-rise ${3.5 + i * 0.5}s ease-in ${i * 0.45}s infinite`,
        }}>💕</span>
      ))}

      {theme.decorations === 'stars' && ITEMS.map(i => (
        <span key={i} className="absolute select-none" style={{
          left: `${(i * 9 + 3) % 95}%`, top: `${(i * 8 + 10) % 65}%`,
          fontSize: `${8 + (i % 4) * 3}px`, opacity: 0.5,
          animation: `season-twinkle ${2 + i * 0.3}s ease-in-out ${i * 0.2}s infinite`,
        }}>⭐</span>
      ))}

      {/* July 4th: stars + falling confetti */}
      {theme.decorations === 'stars-confetti' && (
        <>
          {ITEMS.map(i => (
            <span key={`star-${i}`} className="absolute select-none" style={{
              left: `${(i * 9 + 3) % 95}%`, top: `${(i * 8 + 10) % 60}%`,
              fontSize: `${8 + (i % 4) * 3}px`, opacity: 0.6,
              animation: `season-twinkle ${2 + i * 0.3}s ease-in-out ${i * 0.2}s infinite`,
            }}>⭐</span>
          ))}
          {ITEMS.map(i => (
            <span key={`conf-${i}`} className="absolute select-none font-bold" style={{
              left: `${(i * 11 + 7) % 96}%`, top: '-1rem',
              fontSize: `${7 + (i % 3) * 3}px`,
              color: FIREWORK_COLORS[i % FIREWORK_COLORS.length],
              opacity: 0.75,
              animation: `star-spin ${3 + i * 0.5}s linear ${i * 0.4}s infinite`,
            }}>{CONFETTI_SHAPES[i % CONFETTI_SHAPES.length]}</span>
          ))}
        </>
      )}

      {/* NYE: rising champagne bubbles */}
      {theme.decorations === 'bubbles' && ITEMS.map(i => (
        <div key={i} className="absolute select-none rounded-full border animate-nye-shimmer" style={{
          left: `${(i * 9 + 5) % 90}%`, bottom: '-2rem',
          width: `${8 + (i % 4) * 5}px`, height: `${8 + (i % 4) * 5}px`,
          borderColor: GOLD_PALETTE[i % GOLD_PALETTE.length],
          background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4), transparent)`,
          opacity: 0.65,
          animation: `bubble-rise ${3 + i * 0.7}s ease-in ${i * 0.6}s infinite`,
        }} />
      ))}

      {/* New Year's Day: gold confetti raining */}
      {theme.decorations === 'gold-confetti' && ITEMS.map(i => (
        <span key={i} className="absolute select-none font-bold" style={{
          left: `${(i * 10 + 4) % 96}%`, top: '-1.5rem',
          fontSize: `${8 + (i % 4) * 4}px`,
          color: GOLD_PALETTE[i % GOLD_PALETTE.length],
          opacity: 0.8,
          animation: `gold-confetti ${3 + i * 0.6}s ease-in ${i * 0.45}s infinite`,
        }}>{CONFETTI_SHAPES[i % CONFETTI_SHAPES.length]}</span>
      ))}

    </div>
  )
}
