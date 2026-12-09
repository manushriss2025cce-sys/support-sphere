
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const dropdownRef = useRef(null)
  const buttonRef = useRef(null)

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
        throw new Error(
          data.message || 'Failed to fetch notifications'
        )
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
        throw new Error(
          data.message || 'Failed to mark notification as read'
        )
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      )
    } catch (error) {
      console.error('Mark as read error:', error.message)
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
        throw new Error(
          data.message || 'Failed to update notifications'
        )
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true
        }))
      )
    } catch (error) {
      console.error('Mark all as read error:', error.message)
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

  // CLOSE WHEN CLICKING OUTSIDE OR PRESSING ESCAPE
  useEffect(() => {
    if (!isOpen) return

    const handleOutsideClick = (event) => {
      const clickedInsideDropdown =
        dropdownRef.current?.contains(event.target)

      const clickedBellButton =
        buttonRef.current?.contains(event.target)

      if (!clickedInsideDropdown && !clickedBellButton) {
        setIsOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('touchstart', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('touchstart', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  return (
    <>
      {/* NOTIFICATION BELL */}
      <div className="relative flex shrink-0 items-center">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => {
            if (!isOpen) {
              fetchNotifications()
            }

            setIsOpen((previous) => !previous)
          }}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
          aria-label="Notifications"
          aria-expanded={isOpen}
        >
          <span className="text-2xl">🔔</span>

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* NOTIFICATION DROPDOWN USING REACT PORTAL */}
      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="
              fixed right-4 top-20 z-[99999]
              flex max-h-[75vh]
              w-[min(24rem,calc(100vw-2rem))]
              flex-col overflow-hidden
              rounded-xl border border-slate-200
              bg-white shadow-2xl
            "
          >
            {/* HEADER */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 p-4">
              <div>
                <h3 className="font-bold text-slate-900">
                  Notifications
                </h3>

                <p className="text-xs text-slate-500">
                  {unreadCount} unread notification(s)
                </p>
              </div>

              <button
                type="button"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 disabled:text-slate-400"
              >
                Mark all as read
              </button>
            </div>

            {/* NOTIFICATION LIST */}
            <div className="min-h-0 flex-1 overflow-y-auto">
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
                    type="button"
                    key={notification._id}
                    onClick={() => markAsRead(notification._id)}
                    className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                      notification.isRead
                        ? 'bg-white'
                        : 'bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="break-words text-sm font-semibold text-slate-800">
                        {notification.title}
                      </p>

                      {!notification.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </div>

                    <p className="mt-1 break-words text-sm text-slate-600">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(
                        notification.createdAt
                      ).toLocaleString()}
                    </p>
                  </button>
                ))
              )}
            </div>

            {/* FOOTER */}
            <div className="shrink-0 border-t border-slate-200 p-3 text-center">
              <button
                type="button"
                onClick={() => fetchNotifications()}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Refresh Notifications
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default NotificationBell
