
import { useEffect, useState } from 'react'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('token')

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length

  // FETCH NOTIFICATIONS
  const fetchNotifications = async (showLoading = true) => {
    try {
      if (!token) return

      if (showLoading) {
        setLoading(true)
      }

      const response = await fetch(
        `${API_BASE_URL}/api/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch notifications')
      }

      setNotifications(data.notifications || [])
    } catch (error) {
      console.error('Notification error:', error.message)
    } finally {
      if (showLoading) {
        setLoading(false)
      }
    }
  }

  // MARK ONE NOTIFICATION AS READ
  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${id}/read`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to mark notification as read')
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      )
    } catch (error) {
      console.error(error.message)
    }
  }

  // MARK ALL NOTIFICATIONS AS READ
  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/read-all`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update notifications')
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true
        }))
      )
    } catch (error) {
      console.error(error.message)
    }
  }

  // INITIAL FETCH AND AUTOMATIC REFRESH
  useEffect(() => {
    fetchNotifications()

    const interval = setInterval(() => {
      fetchNotifications(false)
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative">
      {/* NOTIFICATION BUTTON */}
      <button
        onClick={() => {
          setIsOpen((previous) => !previous)
          if (!isOpen) {
            fetchNotifications()
          }
        }}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <span className="text-2xl">🔔</span>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-3 w-80 rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">

          <div className="flex items-center justify-between border-b p-4">
            <div>
              <h3 className="font-bold text-slate-900">
                Notifications
              </h3>
              <p className="text-xs text-slate-500">
                {unreadCount} unread notification(s)
              </p>
            </div>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 disabled:text-slate-400"
            >
              Mark all as read
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <p className="p-6 text-center text-sm text-slate-500">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">
                No notifications yet
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  onClick={() => markAsRead(notification._id)}
                  className={`w-full border-b p-4 text-left transition hover:bg-slate-50 ${
                    notification.isRead ? 'bg-white' : 'bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-800">
                      {notification.title}
                    </p>

                    {!notification.isRead && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="border-t p-3 text-center">
            <button
              onClick={() => fetchNotifications()}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Refresh Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
