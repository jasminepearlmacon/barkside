import { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function LostDogModal({ dog, onClose }) {
  const { lostDogs, reportLost, markFound } = useApp()
  const [alertSent, setAlertSent] = useState(false)
  const isLost = !!lostDogs[dog.id]

  const handleSendAlert = () => {
    reportLost(dog.id)
    setAlertSent(true)
  }

  const handleMarkFound = () => {
    markFound(dog.id)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] bg-white rounded-t-3xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Emergency header */}
        <div className="bg-red-600 px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">🚨</span>
          <div>
            <p className="text-white font-black text-base">Lost Dog Alert</p>
            <p className="text-red-100 text-xs">Alert nearby Barkside users</p>
          </div>
        </div>

        <div className="px-4 pt-4 pb-6">
          {/* Dog info */}
          <div className="flex items-center gap-3 mb-4 p-3 bg-red-50 rounded-2xl border border-red-100">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-black flex-shrink-0"
              style={{ backgroundColor: dog.color ?? '#6B7280' }}
            >
              {dog.name[0]}
            </div>
            <div>
              <p className="font-black text-gray-900 text-lg">{dog.name}</p>
              <p className="text-sm text-gray-600">{dog.breed} · {dog.age}yr · {dog.sex === 'male' ? '♂' : '♀'}</p>
              {dog.ownerContact && (
                <p className="text-xs text-gray-500 mt-0.5">
                  Owner: {dog.ownerContact.name} · {dog.ownerContact.phone}
                </p>
              )}
            </div>
          </div>

          {isLost ? (
            <>
              <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-amber-50 rounded-xl border border-amber-200">
                <span>📡</span>
                <p className="text-sm font-semibold text-amber-800">
                  Alert active — {alertSent ? 'notifications sent to nearby users' : 'reported to Barkside network'}
                </p>
              </div>
              <button
                onClick={handleMarkFound}
                className="w-full py-3.5 rounded-2xl bg-green-600 text-white font-black text-sm active:scale-95 transition-transform"
              >
                ✓ Mark as Found — {dog.name} is safe!
              </button>
              <button
                onClick={onClose}
                className="w-full mt-2 py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-semibold text-sm active:scale-95 transition-transform"
              >
                Close
              </button>
            </>
          ) : alertSent ? (
            <>
              <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-red-50 rounded-xl border border-red-200">
                <span>📡</span>
                <p className="text-sm font-semibold text-red-800">
                  Emergency alert sent to users within 1 mile
                </p>
              </div>
              <button
                onClick={handleMarkFound}
                className="w-full py-3.5 rounded-2xl bg-green-600 text-white font-black text-sm active:scale-95 transition-transform"
              >
                ✓ Mark as Found — {dog.name} is safe!
              </button>
              <button
                onClick={onClose}
                className="w-full mt-2 py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-semibold text-sm active:scale-95 transition-transform"
              >
                Close
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                Sending an alert will notify all Barkside users within 1 mile of your current location with {dog.name}'s photo and owner contact info.
              </p>
              <button
                onClick={handleSendAlert}
                className="w-full py-3.5 rounded-2xl bg-red-600 text-white font-black text-sm active:scale-95 transition-transform"
              >
                🚨 Send Emergency Alert
              </button>
              <button
                onClick={onClose}
                className="w-full mt-2 py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-semibold text-sm active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
