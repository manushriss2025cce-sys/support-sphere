
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function Profile() {
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
  const role = storedUser.role || 'customer'
  const token = localStorage.getItem('token')

  const [name, setName] = useState(storedUser.name || '')
  const [email, setEmail] = useState(storedUser.email || '')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      setLoading(true)

      const response = await fetch(`${API_BASE_URL}/api/profile/update`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.message || 'Profile update failed')

      localStorage.setItem('user', JSON.stringify(data.user))
      setName(data.user.name)
      setEmail(data.user.email)
      setIsEditing(false)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setName(user.name || '')
    setEmail(user.email || '')
    setIsEditing(false)
    setError('')
    setMessage('')
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match')
      return
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must contain at least 8 characters')
      return
    }

    try {
      setPasswordLoading(true)

      const response = await fetch(`${API_BASE_URL}/api/profile/change-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.message || 'Password change failed')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Password changed successfully!')
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role={role} />

      <div className="min-w-0 flex-1">
        <header className="bg-white px-6 py-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your account information and security.
          </p>
        </header>

        <main className="mx-auto max-w-3xl space-y-6 p-6">

          {/* PROFILE DETAILS */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <div className="mb-8 flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
                {name.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{name || 'User'}</h2>
                <p className="mt-1 capitalize text-slate-500">{role}</p>
              </div>
            </div>

            {message && <p className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">{message}</p>}
            {error && <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isEditing || loading}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing || loading}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">Account Role</label>
                <input
                  type="text"
                  value={role}
                  disabled
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 capitalize text-slate-600"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-slate-600">Account Status</p>
                <p className="font-semibold text-green-600">Active</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-4">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMessage('')
                      setError('')
                      setIsEditing(true)
                    }}
                    className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                      className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </form>
          </section>

          {/* CHANGE PASSWORD */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Change Password</h2>
            <p className="mt-2 text-sm text-slate-500">
              Update your password to keep your account secure.
            </p>

            {passwordMessage && (
              <p className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {passwordError}
              </p>
            )}

            <form onSubmit={handleChangePassword} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  disabled={passwordLoading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={passwordLoading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter new password (minimum 8 characters)"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={passwordLoading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Confirm new password"
                />
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {passwordLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Dashboard
          </button>

        </main>
      </div>
    </div>
  )
}

export default Profile
