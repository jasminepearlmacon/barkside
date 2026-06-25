import { useState, useRef } from 'react'
import DogAvatar from './DogAvatar'
import PhotoPicker from './PhotoPicker'
import { myDog } from '../data/sample'
import { useApp } from '../context/AppContext'

export default function ComposePostSheet({ onClose }) {
  const { addFeedPost, addStory, myDogLive } = useApp()
  const activeDog = myDogLive ?? myDog
  const [photoUrl, setPhotoUrl] = useState(null)
  const [caption, setCaption] = useState('')
  const [postToStory, setPostToStory] = useState(false)
  const [posted, setPosted] = useState(false)
  const textRef = useRef(null)

  const canPost = photoUrl || caption.trim().length > 0

  const handlePost = () => {
    if (!canPost) return
    addFeedPost({
      id: `post-${Date.now()}`,
      type: 'standalone',
      dogId: activeDog.id,
      photoUrl,
      caption: caption.trim(),
      parkId: null,
      parkName: null,
      vibe: null,
      conditions: [],
      createdAt: new Date().toISOString(),
    })
    if (postToStory) {
      addStory({
        id: `story-post-${Date.now()}`,
        dogId: myDog.id,
        photoUrl: photoUrl ?? null,
        caption: caption.trim() || null,
        parkName: null,
        type: 'standalone',
        createdAt: new Date().toISOString(),
      })
    }
    setPosted(true)
    setTimeout(onClose, 800)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] bg-white rounded-t-3xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-100">
          <button onClick={onClose} className="text-sm font-semibold text-gray-500 active:text-gray-800">
            Cancel
          </button>
          <span className="font-bold text-gray-900 text-sm">New Post</span>
          <button
            onClick={handlePost}
            disabled={!canPost}
            className={`text-sm font-bold transition-colors ${
              posted ? 'text-green-500' : canPost ? 'text-[#1D9E75] active:text-[#17885f]' : 'text-gray-300'
            }`}
          >
            {posted ? '✓ Posted!' : 'Post'}
          </button>
        </div>

        <div className="px-4 py-4 flex flex-col gap-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Author */}
          <div className="flex items-center gap-3">
            <DogAvatar dog={activeDog} size="md" />
            <div>
              <p className="font-bold text-gray-900 text-sm">{activeDog.name}</p>
              <p className="text-xs text-gray-400">{activeDog.breed} · Posting to BarkSpace</p>
            </div>
          </div>

          {/* Caption */}
          <textarea
            ref={textRef}
            value={caption}
            onChange={e => setCaption(e.target.value)}
            placeholder="What's happening at the park? 🐾"
            className="w-full resize-none text-sm text-gray-800 placeholder-gray-400 outline-none leading-relaxed"
            rows={3}
            autoFocus
          />

          {/* Photo picker */}
          <PhotoPicker
            photoUrl={photoUrl}
            onPhoto={setPhotoUrl}
            onRemove={() => setPhotoUrl(null)}
            label="Add a photo or video"
          />
        </div>

        {/* Story toggle */}
        <div className="px-4 pt-2 pb-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">Also add to story</p>
            <p className="text-xs text-gray-400 mt-0.5">Visible for 24 hours</p>
          </div>
          <button
            type="button"
            onClick={() => setPostToStory(s => !s)}
            className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${postToStory ? 'bg-[#1D9E75]' : 'bg-gray-200'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${postToStory ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="px-4 pb-6 pt-2">
          <button
            onClick={handlePost}
            disabled={!canPost}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-95 ${
              posted
                ? 'bg-green-500 text-white'
                : canPost
                  ? 'bg-[#1D9E75] text-white shadow-lg shadow-[#1D9E75]/25'
                  : 'bg-gray-100 text-gray-400'
            }`}
          >
            {posted ? '✓ Posted to BarkSpace!' : '📸 Share to BarkSpace'}
          </button>
        </div>
      </div>
    </div>
  )
}
