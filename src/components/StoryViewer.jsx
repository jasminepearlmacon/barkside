import { useState, useEffect, useRef } from 'react'
import DogAvatar from './DogAvatar'
import BarkButton from './BarkButton'
import { useApp } from '../context/AppContext'

const STORY_DURATION = 5000

export default function StoryViewer({ stories, onClose }) {
  const { markStoryViewed } = useApp()
  const [idx, setIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const rafRef = useRef(null)
  const startRef = useRef(null)

  const story = stories[idx]

  useEffect(() => {
    if (!story) { onClose(); return }
    markStoryViewed(story.id)
    setProgress(0)
    startRef.current = performance.now()

    const tick = (now) => {
      const pct = Math.min((now - startRef.current) / STORY_DURATION * 100, 100)
      setProgress(pct)
      if (pct < 100) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        if (idx < stories.length - 1) setIdx(i => i + 1)
        else onClose()
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!story) return null

  const timeAgo = (() => {
    const diff = Math.floor((Date.now() - new Date(story.createdAt).getTime()) / 60000)
    if (diff < 1) return 'Just now'
    if (diff < 60) return `${diff}m ago`
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
    return '1d ago'
  })()

  const isBone = story.type === 'bone'

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-black/80">
      <div className="relative w-full max-w-[390px] bg-black overflow-hidden" style={{ height: '100dvh' }}>

        {/* ── Background ── */}
        {story.photoUrl ? (
          <img
            src={story.photoUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            draggable="false"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: isBone
                ? 'linear-gradient(160deg, #78350f 0%, #b45309 45%, #f59e0b 100%)'
                : 'linear-gradient(160deg, #0c4a6e 0%, #0369a1 60%, #38bdf8 100%)',
            }}
          />
        )}

        {/* Top scrim */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/65 to-transparent pointer-events-none" />
        {/* Bottom scrim */}
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

        {/* ── Progress bars ── */}
        <div className="absolute top-3 inset-x-3 z-10 flex gap-1">
          {stories.map((s, i) => (
            <div key={s.id} className="flex-1 h-[3px] bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full"
                style={{ width: i < idx ? '100%' : i === idx ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* ── Header ── */}
        <div className="absolute top-9 inset-x-0 px-3 z-10 flex items-center gap-2.5">
          <DogAvatar dog={story.dog} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-white text-sm leading-tight">{story.dog.name}</p>
            {story.parkName && (
              <p className="text-white/65 text-[11px] mt-0.5 truncate">📍 {story.parkName}</p>
            )}
          </div>
          <span className="text-white/50 text-xs flex-shrink-0">{timeAgo}</span>
          <button
            onClick={onClose}
            className="ml-1 w-8 h-8 flex items-center justify-center text-white/70 active:text-white active:scale-90 transition-transform"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* ── Card-type story text (no photo) ── */}
        {!story.photoUrl && story.caption && (
          <div className="absolute inset-0 flex items-center justify-center px-10 pointer-events-none z-10">
            <p className="text-white text-xl font-bold text-center leading-relaxed drop-shadow-lg">
              {story.caption}
            </p>
          </div>
        )}

        {/* ── Photo caption overlay ── */}
        {story.photoUrl && story.caption && (
          <div className="absolute bottom-44 inset-x-4 z-10 pointer-events-none">
            <p className="text-white font-semibold text-sm leading-snug drop-shadow">{story.caption}</p>
          </div>
        )}

        {/* ── Tap zones — left=back, right=forward ── */}
        <button
          className="absolute left-0 top-20 bottom-40 w-1/3 z-20"
          aria-label="Previous story"
          onClick={() => idx > 0 ? setIdx(i => i - 1) : onClose()}
        />
        <button
          className="absolute right-0 top-20 bottom-40 w-1/3 z-20"
          aria-label="Next story"
          onClick={() => idx < stories.length - 1 ? setIdx(i => i + 1) : onClose()}
        />

        {/* ── Bottom actions ── */}
        <div className="absolute bottom-0 inset-x-0 px-4 pb-8 z-10 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <BarkButton dogId={story.dogId} baseCount={story.dog?.barks ?? 0} />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex-1 bg-white/15 border border-white/25 rounded-full px-4 py-2.5 backdrop-blur-sm">
              <span className="text-white/50 text-sm select-none">
                Message {story.dog?.name}'s owner…
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
