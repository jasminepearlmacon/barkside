import { forwardRef } from 'react'
import DogAvatar from './DogAvatar'
import { parks } from '../data/sample'

const CARD_W = 320
const CARD_H = 569 // 9:16 ratio

const DogCard = forwardRef(function DogCard({
  dog,
  accentColor = '#1D9E75',
  profileThemeStyle = {},
  profileOverlayStyle = null,
  profileEmoji = null,
  lifeFriends = [],
  allDogsList = [],
  boneStreak = { current: 0 },
  showStats = { visits: true, friends: true, streak: true, tags: true },
}, ref) {
  const homePark = dog.hangouts?.[0]?.park ?? null
  const tags = (dog.personality ?? []).filter(p => p.type === 'positive').slice(0, 3)

  const bestFriendEntry = lifeFriends[0] ?? null
  const bestFriendDog = bestFriendEntry ? allDogsList.find(d => d.id === bestFriendEntry.otherId) : null
  const bondPark = bestFriendEntry?.mostCommonParkId
    ? parks.find(p => p.id === bestFriendEntry.mostCommonParkId)
    : null

  const sexLabel = dog.sex === 'male' ? '♂' : '♀'
  const visits = dog.stats?.visits ?? 0
  const friendCount = lifeFriends.length
  const streak = boneStreak?.current ?? 0

  const showStreakStat = showStats.streak && streak > 0
  const statCount = [showStats.visits, showStats.friends, showStreakStat].filter(Boolean).length

  const sinceLabel = bestFriendEntry?.firstDate
    ? new Date(bestFriendEntry.firstDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : null

  return (
    <div
      ref={ref}
      style={{
        width: CARD_W,
        height: CARD_H,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        ...profileThemeStyle,
        flexShrink: 0,
      }}
    >
      {/* Background overlay */}
      {profileOverlayStyle && (
        <div style={{ position: 'absolute', inset: 0, ...profileOverlayStyle, zIndex: 0 }} />
      )}

      {/* Scrim so content always reads */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.18) 100%)',
      }} />

      {/* Main content */}
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        height: '100%', paddingLeft: 20, paddingRight: 20,
      }}>

        {/* Avatar */}
        <div style={{ marginTop: 44 }}>
          <div style={{
            width: 104, height: 104, borderRadius: '50%',
            border: `4px solid ${accentColor}`,
            boxShadow: `0 0 0 3px rgba(255,255,255,0.6), 0 10px 32px rgba(0,0,0,0.35)`,
            overflow: 'hidden', background: '#fff',
          }}>
            <DogAvatar dog={dog} size="xl" />
          </div>
        </div>

        {/* Name */}
        <h1 style={{
          fontSize: 32, fontWeight: 900, lineHeight: 1.1,
          color: accentColor, marginTop: 12, marginBottom: 0, textAlign: 'center',
          filter: 'drop-shadow(0 2px 6px rgba(255,255,255,0.5)) drop-shadow(0 1px 2px rgba(0,0,0,0.25))',
        }}>
          {dog.name}{profileEmoji ? ` ${profileEmoji}` : ''}
        </h1>

        {/* Breed line */}
        <p style={{
          fontSize: 13, fontWeight: 600, color: 'rgba(0,0,0,0.55)',
          marginTop: 4, marginBottom: 0, textAlign: 'center',
          textShadow: '0 1px 3px rgba(255,255,255,0.6)',
        }}>
          {dog.breed} · {dog.age}yr · {sexLabel}
        </p>

        {/* Home park */}
        {homePark && (
          <p style={{
            fontSize: 12, fontWeight: 700, color: accentColor,
            marginTop: 5, marginBottom: 0, textAlign: 'center',
            textShadow: '0 1px 4px rgba(255,255,255,0.5)',
          }}>
            📍 {homePark}
          </p>
        )}

        {/* White info card */}
        <div style={{
          marginTop: 20, width: '100%',
          background: 'rgba(255,255,255,0.93)',
          borderRadius: 20, padding: '16px 18px',
          boxShadow: '0 6px 28px rgba(0,0,0,0.18)',
        }}>

          {/* Stats row */}
          {(showStats.visits || showStats.friends || showStreakStat) && (
            <div style={{
              display: 'flex', justifyContent: statCount === 1 ? 'center' : 'space-around',
              gap: statCount === 1 ? 0 : 8,
              paddingBottom: (showStats.tags && tags.length > 0) || bestFriendDog ? 12 : 0,
              marginBottom: (showStats.tags && tags.length > 0) || bestFriendDog ? 12 : 0,
              borderBottom: (showStats.tags && tags.length > 0) || bestFriendDog ? '1px solid rgba(0,0,0,0.07)' : 'none',
            }}>
              {showStats.visits && (
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#111', lineHeight: 1 }}>{visits}</div>
                  <div style={{ fontSize: 9, color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>🐾 Visits</div>
                </div>
              )}
              {showStats.friends && (
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#111', lineHeight: 1 }}>{friendCount}</div>
                  <div style={{ fontSize: 9, color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>💛 Friends</div>
                </div>
              )}
              {showStreakStat && (
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#111', lineHeight: 1 }}>{streak}</div>
                  <div style={{ fontSize: 9, color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>🦴 Streak</div>
                </div>
              )}
            </div>
          )}

          {/* Personality tags */}
          {showStats.tags && tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: bestFriendDog ? 12 : 0 }}>
              {tags.map(tag => (
                <span key={tag.label} style={{
                  padding: '4px 10px', borderRadius: 99,
                  background: `${accentColor}18`,
                  border: `1px solid ${accentColor}30`,
                  fontSize: 11, fontWeight: 700, color: accentColor,
                }}>
                  {tag.label}
                </span>
              ))}
            </div>
          )}

          {/* Best friend */}
          {bestFriendDog && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 9,
              padding: '9px 12px',
              background: 'rgba(254,243,199,0.8)',
              borderRadius: 12, border: '1px solid rgba(217,119,6,0.2)',
            }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>💛</span>
              <div>
                <p style={{ fontSize: 12, fontWeight: 800, color: '#92400e', margin: 0, lineHeight: 1.3 }}>
                  Besties with {bestFriendDog.name}
                </p>
                <p style={{ fontSize: 10, color: '#b45309', margin: 0, marginTop: 2 }}>
                  {bestFriendEntry.count ?? 0} shared park day{(bestFriendEntry.count ?? 0) !== 1 ? 's' : ''}
                  {bondPark ? ` · bonded at ${bondPark.name}` : ''}
                  {sinceLabel ? ` · since ${sinceLabel}` : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Watermark */}
        <div style={{
          marginTop: 'auto', paddingBottom: 22,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        }}>
          <span style={{ fontSize: 22, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>🐾</span>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', margin: 0, textShadow: '0 1px 3px rgba(0,0,0,0.5)', letterSpacing: '0.04em' }}>barksideapp.com</p>
        </div>
      </div>
    </div>
  )
})

export default DogCard
export { CARD_W, CARD_H }
