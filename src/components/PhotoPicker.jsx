import { useRef } from 'react'

export default function PhotoPicker({ photoUrl, onPhoto, onRemove, label = 'Add a photo', compact = false }) {
  const inputRef = useRef(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onPhoto(ev.target.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  if (photoUrl) {
    return (
      <div className="relative">
        <img
          src={photoUrl}
          alt="Selected"
          className={`w-full object-cover rounded-2xl ${compact ? 'h-36' : 'h-52'}`}
        />
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white text-sm flex items-center justify-center active:scale-90 transition-transform"
        >
          ✕
        </button>
        <button
          onClick={() => inputRef.current?.click()}
          className="absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-semibold active:scale-95 transition-transform"
        >
          📷 Change
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    )
  }

  return (
    <button
      onClick={() => inputRef.current?.click()}
      className={`w-full border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-[#1D9E75] hover:text-[#1D9E75] transition-colors active:scale-[0.98] ${compact ? 'py-4' : 'py-8'}`}
    >
      <span className={compact ? 'text-2xl' : 'text-3xl'}>📷</span>
      <span className="text-sm font-semibold">{label}</span>
      {!compact && <span className="text-xs text-gray-400">Tap to choose from your camera roll</span>}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </button>
  )
}
