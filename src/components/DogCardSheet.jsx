import { useState, useRef, useCallback } from 'react'
import html2canvas from 'html2canvas'
import DogCard from './DogCard'
import { ChevronLeftIcon } from './Icons'

const STAT_OPTIONS = [
  { key: 'visits',  label: '🐾 Park visits' },
  { key: 'friends', label: '💛 Friends for Life' },
  { key: 'streak',  label: '🦴 Bone streak' },
  { key: 'tags',    label: '✨ Personality tags' },
]

export default function DogCardSheet({
  dog, accentColor, profileThemeStyle, profileOverlayStyle, profileEmoji,
  lifeFriends, allDogsList, boneStreak, onClose,
}) {
  const cardRef = useRef(null)
  const [exporting, setExporting] = useState(false)
  const [exportDone, setExportDone] = useState(null) // 'share' | 'save'
  const [showCustomize, setShowCustomize] = useState(false)
  const [showStats, setShowStats] = useState({ visits: true, friends: true, streak: true, tags: true })

  const toggleStat = useCallback(key => {
    setShowStats(prev => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const exportCard = useCallback(async (mode) => {
    if (!cardRef.current || exporting) return
    setExporting(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
      })

      if (mode === 'share') {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'))
        const file = new File([blob], `${dog.name}-barkside-card.png`, { type: 'image/png' })
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${dog.name} on Barkside`,
            text: `Check out ${dog.name}'s Barkside dog card! 🐾`,
          })
          setExportDone('share')
          setTimeout(() => setExportDone(null), 2000)
          return
        }
        // Fallback to download if share not supported
      }

      // Download
      const link = document.createElement('a')
      link.download = `${dog.name}-barkside-card.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setExportDone('save')
      setTimeout(() => setExportDone(null), 2000)
    } catch (err) {
      console.error('Card export failed:', err)
    } finally {
      setExporting(false)
    }
  }, [dog.name, exporting])

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-white/70 active:text-white transition-colors"
        >
          <ChevronLeftIcon className="w-5 h-5" />
          <span className="text-sm font-semibold">Done</span>
        </button>
        <span className="text-sm font-bold text-white">{dog.name}'s Dog Card</span>
        <button
          onClick={() => setShowCustomize(v => !v)}
          className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
            showCustomize ? 'bg-white text-gray-900' : 'bg-white/10 text-white/70 active:bg-white/20'
          }`}
        >
          Customize
        </button>
      </div>

      {/* Customize panel */}
      {showCustomize && (
        <div className="px-4 pb-3 flex-shrink-0">
          <div className="bg-white/10 rounded-2xl p-3 grid grid-cols-2 gap-2">
            {STAT_OPTIONS.map(opt => (
              <button
                key={opt.key}
                onClick={() => toggleStat(opt.key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 ${
                  showStats[opt.key]
                    ? 'bg-white text-gray-900'
                    : 'bg-white/10 text-white/50'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded border flex-shrink-0 flex items-center justify-center ${
                  showStats[opt.key] ? 'bg-green-500 border-green-500' : 'border-white/40'
                }`}>
                  {showStats[opt.key] && <span className="text-white text-[8px] font-black">✓</span>}
                </div>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Card preview */}
      <div className="flex-1 flex items-center justify-center overflow-hidden px-6 py-2">
        <div
          style={{ borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', flexShrink: 0 }}
        >
          <DogCard
            ref={cardRef}
            dog={dog}
            accentColor={accentColor}
            profileThemeStyle={profileThemeStyle}
            profileOverlayStyle={profileOverlayStyle}
            profileEmoji={profileEmoji}
            lifeFriends={lifeFriends}
            allDogsList={allDogsList}
            boneStreak={boneStreak}
            showStats={showStats}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-4 pb-8 pt-3 flex flex-col gap-2.5 flex-shrink-0">
        <button
          onClick={() => exportCard('share')}
          disabled={exporting}
          className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
            exportDone === 'share'
              ? 'bg-green-500 text-white'
              : 'bg-white text-gray-900 active:bg-gray-100'
          }`}
        >
          {exporting && exportDone !== 'save' ? (
            <span className="text-gray-500">Generating...</span>
          ) : exportDone === 'share' ? (
            '✓ Shared!'
          ) : (
            <>
              <span>🔗</span>
              <span>Share Card</span>
            </>
          )}
        </button>

        <button
          onClick={() => exportCard('save')}
          disabled={exporting}
          className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
            exportDone === 'save'
              ? 'bg-green-500 text-white'
              : 'bg-white/10 text-white active:bg-white/20'
          }`}
        >
          {exporting && exportDone !== 'share' ? (
            <span className="text-white/60">Generating...</span>
          ) : exportDone === 'save' ? (
            '✓ Saved!'
          ) : (
            <>
              <span>📥</span>
              <span>Save to Photos</span>
            </>
          )}
        </button>

        <p className="text-center text-xs text-white/30 mt-1">
          Card saves as a PNG — perfect for Instagram Stories
        </p>
      </div>
    </div>
  )
}
