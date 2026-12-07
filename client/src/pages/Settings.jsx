
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'

function Settings() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    user = {}
  }

  const role = user.role || 'customer'

  const [theme, setTheme] = useState(
    localStorage.getItem('supportSphereTheme') || 'light'
  )

  const [emailNotifications, setEmailNotifications] = useState(
    localStorage.getItem('emailNotifications') !== 'false'
  )

  const [ticketNotifications, setTicketNotifications] = useState(
    localStorage.getItem('ticketNotifications') !== 'false'
  )

  const [message, setMessage] = useState('')

  // Redirect if user is not logged in
  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true })
    }
  }, [token, navigate])

  // Apply theme immediately throughout the application
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('supportSphereTheme', theme)
  }, [theme])

  const savePreferences = () => {
    localStorage.setItem('supportSphereTheme', theme)
    localStorage.setItem('emailNotifications', String(emailNotifications))
    localStorage.setItem('ticketNotifications', String(ticketNotifications))

    setMessage('Your preferences have been saved successfully.')

    setTimeout(() => setMessage(''), 3000)
  }

  if (!token) return null

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar role={role} />

      <main className="min-w-0 flex-1 p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your SupportSphere account and preferences.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* ACCOUNT INFORMATION */}
        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h2 className="mb-5 text-lg font-bold text-slate-800 dark:text-white">
            Account Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Name</p>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {user.name || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {user.email || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Role</p>
              <p className="mt-1 font-semibold capitalize text-slate-800 dark:text-slate-200">
                {role}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/profile')}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Edit Profile
          </button>
        </section>

        {/* APPEARANCE */}
        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h2 className="mb-2 text-lg font-bold text-slate-800 dark:text-white">
            Appearance
          </h2>

          <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
            Select your preferred display mode.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setTheme('light')}
              className={`rounded-lg border px-5 py-3 text-sm font-semibold ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 dark:border-slate-600 dark:text-slate-300'
              }`}
            >
              ☀ Light Mode
            </button>

            <button
              onClick={() => setTheme('dark')}
              className={`rounded-lg border px-5 py-3 text-sm font-semibold ${
                theme === 'dark'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 dark:border-slate-600 dark:text-slate-300'
              }`}
            >
              ☾ Dark Mode
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
            Your theme is applied immediately and saved automatically.
          </p>
        </section>

        {/* NOTIFICATION PREFERENCES */}
        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h2 className="mb-2 text-lg font-bold text-slate-800 dark:text-white">
            Notification Preferences
          </h2>

          <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
            Manage your notification preferences.
          </p>

          <div className="space-y-5">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Email Notifications
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Email updates about your account.
                </p>
              </div>

              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={e => setEmailNotifications(e.target.checked)}
                className="h-5 w-5 accent-blue-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Ticket Notifications
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Updates about ticket status and assignments.
                </p>
              </div>

              <input
                type="checkbox"
                checked={ticketNotifications}
                onChange={e => setTicketNotifications(e.target.checked)}
                className="h-5 w-5 accent-blue-600"
              />
            </label>
          </div>

          <button
            onClick={savePreferences}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Preferences
          </button>
        </section>

        {/* ADMIN SETTINGS */}
        {role === 'admin' && (
          <section className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
            <h2 className="mb-2 text-lg font-bold text-slate-800 dark:text-white">
              System Settings
            </h2>

            <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
              Administrative system management.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/sla-management')}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                SLA Management
              </button>

              <button
                onClick={() => navigate('/audit-logs')}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Audit Logs
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default Settings
