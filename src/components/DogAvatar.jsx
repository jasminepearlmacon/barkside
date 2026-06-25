import { useApp } from '../context/AppContext'

const sizeMap = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-12 h-12 text-base',
  lg: 'w-16 h-16 text-xl',
  xl: 'w-24 h-24 text-3xl',
  '2xl': 'w-32 h-32 text-5xl',
}

const pawSizeMap = {
  xs: 'text-sm',
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
  xl: 'text-4xl',
  '2xl': 'text-6xl',
}

const dotSizeMap = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
  '2xl': 'w-5 h-5 border-2',
}

const statusDotColor = {
  'checked-in': 'bg-green-500',
  'checked-out': 'bg-amber-400',
  'not-out': 'bg-gray-300',
}

export default function DogAvatar({ dog, size = 'md', showStatus = false, ring = false }) {
  const { dogPhotos } = useApp()
  const photoUrl = dogPhotos?.[dog.id]

  const ringStyle = ring
    ? dog.status === 'checked-in'
      ? 'ring-2 ring-[#1D9E75] ring-offset-2'
      : 'ring-2 ring-gray-200 ring-offset-2'
    : ''

  return (
    <div className="relative inline-flex flex-shrink-0">
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={dog.name}
          className={`${sizeMap[size]} rounded-full object-cover select-none ${ringStyle}`}
        />
      ) : (
        <div
          className={`${sizeMap[size]} rounded-full flex items-center justify-center select-none ${ringStyle}`}
          style={{ backgroundColor: dog.color ?? '#9CA3AF' }}
        >
          <span className={pawSizeMap[size]} style={{ lineHeight: 1 }}>🐾</span>
        </div>
      )}
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${dotSizeMap[size]} rounded-full border-white ${statusDotColor[dog.status] ?? 'bg-gray-300'}`}
        />
      )}
    </div>
  )
}
