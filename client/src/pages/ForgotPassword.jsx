
import { useState } from 'react'
import { Link } from 'react-router-dom'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetURL, setResetURL] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')
    setResetURL('')
    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      setMessage(data.message)

      // Development only: show the reset link returned by the API.
      if (data.resetURL) {
        setResetURL(data.resetURL)
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-slate-800 text-center">
          Forgot Password?
        </h1>

        <p className="text-slate-500 text-center mt-3 mb-8">
          Enter your registered email address to generate a password reset link.
        </p>

        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-5 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email Address
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
            required
            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500 mb-6"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? 'Generating Link...' : 'Reset Password'}
          </button>

        </form>

        {resetURL && (
          <div className="mt-6 bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm font-semibold text-blue-800 mb-2">
              Development Reset Link
            </p>

            <a
              href={resetURL}
              className="text-sm text-blue-600 underline break-all"
            >
              Open Reset Password Page
            </a>
          </div>
        )}

        <div className="text-center mt-6">
          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  )
}

export default ForgotPassword
