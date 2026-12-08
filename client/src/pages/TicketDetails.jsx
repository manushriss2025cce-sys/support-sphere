
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function TicketDetails() {
  const { ticketId } = useParams()
  const navigate = useNavigate()

  const [ticket, setTicket] = useState(null)
  const [comments, setComments] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [commentsLoading, setCommentsLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [commentError, setCommentError] = useState('')
  const [success, setSuccess] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const token = localStorage.getItem('token')

  // FETCH TICKET DETAILS
  const fetchTicket = async () => {
    try {
      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/${ticketId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load ticket')
      }

      setTicket(data.ticket)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // FETCH TICKET COMMENTS
  const fetchComments = async () => {
    try {
      setCommentsLoading(true)
      setCommentError('')

      const response = await fetch(
        `${API_BASE_URL}/api/comments/${ticketId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load comments')
      }

      setComments(data.comments || [])
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setCommentsLoading(false)
    }
  }

  useEffect(() => {
    fetchTicket()
    fetchComments()
  }, [ticketId])

  // SEND COMMENT
  const handleSendComment = async (e) => {
    e.preventDefault()

    if (!message.trim()) {
      setCommentError('Please enter a message.')
      return
    }

    try {
      setSending(true)
      setCommentError('')
      setSuccess('')

      const response = await fetch(
        `${API_BASE_URL}/api/comments/${ticketId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            message: message.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to send comment')
      }

      setComments((previousComments) => [
        ...previousComments,
        data.comment
      ])

      setMessage('')
      setSuccess('Message sent successfully!')
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleBack = () => {
    navigate('/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-8 text-center">
        Loading ticket details...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow-sm">
          <p className="text-red-600">{error}</p>

          <button
            onClick={handleBack}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8">
          <p>Ticket not found.</p>

          <button
            onClick={handleBack}
            className="mt-4 text-blue-600 hover:underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-3xl space-y-6">

        {/* TICKET DETAILS CARD */}
        <div className="rounded-xl bg-white p-8 shadow-sm">

          <button
            onClick={handleBack}
            className="mb-6 text-blue-600 hover:underline"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-2xl font-bold text-slate-900">
            Ticket Details
          </h1>

          <p className="mt-2 text-slate-500">
            Track and review your support request.
          </p>

          {/* TICKET ID */}
          <div className="mt-6 rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-600">Ticket ID</p>

            <p className="mt-1 font-bold text-blue-800">
              {ticket.ticketId}
            </p>
          </div>

          {/* CUSTOMER INFORMATION */}
          <div className="mt-6 border-b pb-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Customer Information
            </h2>

            <p className="text-sm text-slate-500">Customer Name</p>

            <p className="font-medium text-slate-800">
              {ticket.createdBy?.name || user.name || 'Unknown'}
            </p>

            <p className="mt-3 text-sm text-slate-500">
              Email Address
            </p>

            <p className="font-medium text-slate-800">
              {ticket.createdBy?.email || user.email || 'Not available'}
            </p>
          </div>

          {/* REQUEST INFORMATION */}
          <div className="mt-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Request Information
            </h2>

            <div className="space-y-5">

              <div>
                <p className="text-sm text-slate-500">Title</p>
                <p className="font-medium text-slate-800">
                  {ticket.title}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Description</p>
                <p className="whitespace-pre-wrap text-slate-800">
                  {ticket.description}
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <p className="text-sm text-slate-500">Category</p>
                  <p className="font-medium text-slate-800">
                    {ticket.category}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Priority</p>
                  <p className="font-medium text-slate-800">
                    {ticket.priority}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Current Status
                  </p>

                  <span className="mt-1 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                    {ticket.status}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Date Created
                  </p>

                  <p className="font-medium text-slate-800">
                    {new Date(ticket.createdAt).toLocaleString()}
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* TICKET CONVERSATION */}
        <div className="rounded-xl bg-white p-8 shadow-sm">

          <div className="border-b pb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Ticket Conversation
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Communicate with the customer support team.
            </p>
          </div>

          {/* COMMENTS LIST */}
          <div className="mt-6 space-y-4">

            {commentsLoading ? (
              <p className="text-center text-slate-500">
                Loading conversation...
              </p>
            ) : comments.length === 0 ? (
              <div className="rounded-lg bg-slate-50 p-6 text-center">
                <p className="font-medium text-slate-700">
                  No messages yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Start the conversation by sending a message.
                </p>
              </div>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment._id}
                  className={`rounded-xl p-4 ${
                    comment.user?._id === user.id ||
                    comment.user?._id === user._id
                      ? 'ml-6 bg-blue-50'
                      : 'mr-6 bg-slate-100'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <p className="font-semibold text-slate-800">
                      {comment.user?.name || 'Unknown User'}
                    </p>

                    <span className="text-xs text-slate-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>

                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {comment.message}
                  </p>

                  <span className="mt-2 inline-block rounded-full bg-white px-2 py-1 text-xs text-slate-500">
                    {comment.user?.role || 'User'}
                  </span>
                </div>
              ))
            )}

          </div>

          {/* ERROR MESSAGE */}
          {commentError && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {commentError}
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* SEND MESSAGE FORM */}
          <form onSubmit={handleSendComment} className="mt-6 border-t pt-6">

            <label className="mb-2 block font-semibold text-slate-800">
              Write a Message
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              rows="4"
              maxLength="2000"
              className="w-full rounded-lg border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <p className="text-xs text-slate-400">
                {message.length}/2000 characters
              </p>

              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>

            </div>
          </form>

        </div>
      </div>
    </div>
  )
}

export default TicketDetails
