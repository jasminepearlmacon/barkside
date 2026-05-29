import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { sampleNotifications } from '../data/notifications'

function timeAgo(ts) {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return 'yesterday'
  return `${d}d ago`
}

const TYPE_COLORS = {
  'bone':             { bg: '#fef3c7', color: '#d97706' },
  'friends-for-life': { bg: '#fef9c3', color: '#ca8a04' },
  'badge':            { bg: '#ede9fe', color: '#7c3aed' },
  'follower':         { bg: '#dcfce7', color: '#16a34a' },
  'bark':             { bg: '#dbeafe', color: '#2563eb' },
  'lost-dog':         { bg: '#fee2e2', color: '#dc2626' },
  'birthday':         { bg: '#fce7f3', color: '#db2777' },
  'gotcha-day':       { bg: '#ffedd5', color: '#ea580c' },
  'park-regular':     { bg: '#dcfce7', color: '#15803d' },
  'top-dog':          { bg: '#fef9c3', color: '#ca8a04' },
  'first-sniff':      { bg: '#ccfbf1', color: '#0d9488' },
  'wrapped':          { bg: '#f3e8ff', color: '#7c3aed' },
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function NotifCard({ notif, isRead, onTap }) {
  const colors = TYPE_COLORS[notif.type] ?? { bg: '#f3f4f6', color: '#6b7280' }

  return (
    <button
      onClick={onTap}
      className={`w-full text-left flex items-start gap-3 px-4 py-3.5 border-b border-gray-100 transition-colors active:bg-gray-50 ${
        notif.urgent
          ? 'bg-red-50 border-l-[3px] border-l-red-500'
          : !isRead
          ? 'bg-emerald-50/40 border-l-[3px] border-l-emerald-400'
          : 'border-l-[3px] border-l-transparent'
      }`}
    >
      {/* Icon circle */}
      <div
        className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg mt-0.5"
        style={{ background: colors.bg }}
      >
        {notif.emoji}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm leading-snug ${isRead ? 'font-medium text-gray-600' : 'font-bold text-gray-900'}`}>
            {notif.title}
          </p>
          <span className="text-[11px] text-gray-400 whitespace-nowrap flex-shrink-0 mt-0.5">
            {timeAgo(notif.timestamp)}
          </span>
        </div>
        <p className="text-xs text-gray-500 leading-snug mt-0.5 pr-1">{notif.body}</p>
      </div>
    </button>
  )
}

export default function Notifications() {
  const navigate = useNavigate()
  const { notifReadIds, markNotifRead, markAllNotifsRead } = useApp()

  const urgentNotifs = sampleNotifications.filter(n => n.urgent)
  const regularNotifs = sampleNotifications
    .filter(n => !n.urgent)
    .sort((a, b) => b.timestamp - a.timestamp)

  const hasUnread = sampleNotifications.some(n => !notifReadIds.has(n.id))
  const unreadCount = sampleNotifications.filter(n => !notifReadIds.has(n.id)).length

  const handleTap = (notif) => {
    markNotifRead(notif.id)
    navigate(notif.link)
  }

  const handleMarkAll = () => {
    markAllNotifsRead(sampleNotifications.map(n => n.id))
  }

  return (
    <div className="min-h-full bg-white">

      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-1 -ml-1.5 text-gray-600 active:text-gray-900 transition-colors"
          >
            <ChevronLeft />
          </button>
          <h1 className="text-lg font-black text-gray-900">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-black rounded-full px-1.5 py-0.5 min-w-[18px] text-center leading-none">
              {unreadCount}
            </span>
          )}
        </div>
        {hasUnread && (
          <button
            onClick={handleMarkAll}
            className="text-xs font-semibold text-emerald-600 active:text-emerald-700 px-2.5 py-1.5 rounded-xl bg-emerald-50 active:bg-emerald-100 transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      {sampleNotifications.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
          <div className="text-6xl mb-4 select-none">🐾</div>
          <p className="text-base font-bold text-gray-800 mb-1">All caught up!</p>
          <p className="text-sm text-gray-500 leading-relaxed">
            Check back when something exciting happens
          </p>
        </div>
      ) : (
        <>
          {/* Urgent / lost dog — always pinned at top */}
          {urgentNotifs.length > 0 && (
            <div>
              <div className="bg-red-600 px-4 py-1.5 flex items-center gap-2">
                <span className="text-white text-[11px] font-black uppercase tracking-wider">
                  🚨 Urgent &mdash; {urgentNotifs.length} active alert{urgentNotifs.length > 1 ? 's' : ''}
                </span>
              </div>
              {urgentNotifs.map(n => (
                <NotifCard
                  key={n.id}
                  notif={n}
                  isRead={notifReadIds.has(n.id)}
                  onTap={() => handleTap(n)}
                />
              ))}
              <div className="h-1.5 bg-gray-50 border-b border-gray-200" />
            </div>
          )}

          {/* Regular notifications in reverse chronological order */}
          {regularNotifs.map(n => (
            <NotifCard
              key={n.id}
              notif={n}
              isRead={notifReadIds.has(n.id)}
              onTap={() => handleTap(n)}
            />
          ))}

          {/* Bottom padding */}
          <div className="h-8" />
        </>
      )}
    </div>
  )
}
