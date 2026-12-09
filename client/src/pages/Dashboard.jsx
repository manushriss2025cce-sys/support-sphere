
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

const API = `${API_BASE_URL}/api`

function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const token = localStorage.getItem('token')

  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    user = {}
  }

  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [creating, setCreating] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Technical Issue')
  const [priority, setPriority] = useState('Medium')
  const [description, setDescription] = useState('')

  // FETCH CUSTOMER TICKETS
  const fetchTickets = async (showError = true) => {
    try {
      const response = await fetch(`${API}/tickets/my-tickets`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load tickets')
      }

      const ticketList = Array.isArray(data)
        ? data
        : data.tickets || []

      setTickets(ticketList)
      return ticketList
    } catch (err) {
      if (showError) {
        setError(err.message || 'Unable to load tickets')
      }
      return null
    } finally {
      setLoading(false)
    }
  }

  // INITIAL LOAD
  useEffect(() => {
    if (!token || user.role !== 'customer') {
      navigate('/login')
      return
    }

    fetchTickets()
  }, [])

  // SIDEBAR HASH NAVIGATION
  useEffect(() => {
    if (!location.hash) return

    const sectionId = location.hash.substring(1)

    const timer = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 150)

    return () => clearTimeout(timer)
  }, [location.hash])

  // REFRESH TICKETS
  const handleRefresh = async () => {
    setRefreshing(true)
    setError('')

    try {
      await fetchTickets()
    } finally {
      setRefreshing(false)
    }
  }

  // CREATE NEW TICKET
  const handleCreateTicket = async (e) => {
    e.preventDefault()

    if (creating) return

    setError('')
    setSuccess('')

    if (!title.trim() || !description.trim()) {
      setError('Please fill in all required fields')
      return
    }

    setCreating(true)

    try {
      const response = await fetch(`${API}/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          priority,
          description: description.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create ticket')
      }

      // Read the newly created ticket from the API response.
      const newTicket = data.ticket || data.newTicket || (
        data._id || data.ticketId ? data : null
      )

      // Clear the form immediately after successful creation.
      setTitle('')
      setCategory('Technical Issue')
      setPriority('Medium')
      setDescription('')

      // Add the new ticket immediately if the backend returned it.
      if (newTicket) {
        setTickets(previousTickets => {
          const alreadyExists = previousTickets.some(ticket =>
            ticket._id === newTicket._id ||
            ticket.ticketId === newTicket.ticketId
          )

          if (alreadyExists) return previousTickets

          return [newTicket, ...previousTickets]
        })
      }

      setSuccess(
        'Support ticket created successfully! Your ticket is saved.'
      )

      // Release the submit button without waiting for ticket refresh.
      setCreating(false)

      // Refresh the ticket list in the background.
      fetchTickets(false)

      // Navigate to the ticket list.
      setTimeout(() => {
        document.getElementById('tickets')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
      }, 100)

    } catch (err) {
      setError(err.message || 'Unable to create ticket')
    } finally {
      setCreating(false)
    }
  }

  // TICKET STATISTICS
  const totalTickets = tickets.length

  const openTickets = tickets.filter(ticket =>
    ['open', 'assigned'].includes(
      (ticket.status || '').toLowerCase()
    )
  ).length

  const inProgressTickets = tickets.filter(ticket =>
    (ticket.status || '').toLowerCase() === 'in progress'
  ).length

  const resolvedTickets = tickets.filter(ticket =>
    ['resolved', 'closed'].includes(
      (ticket.status || '').toLowerCase()
    )
  ).length

  // STATUS STYLE
  const getStatusStyle = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'open':
        return 'bg-amber-100 text-amber-700'
      case 'assigned':
        return 'bg-purple-100 text-purple-700'
      case 'in progress':
        return 'bg-blue-100 text-blue-700'
      case 'resolved':
        return 'bg-green-100 text-green-700'
      case 'closed':
        return 'bg-slate-200 text-slate-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  // PRIORITY STYLE
  const getPriorityStyle = (value) => {
    switch ((value || '').toLowerCase()) {
      case 'high':
        return 'text-red-600'
      case 'medium':
        return 'text-amber-600'
      case 'low':
        return 'text-green-600'
      default:
        return 'text-slate-600'
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar role="customer" />

      <div className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm">

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Customer Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Welcome back, {user.name || 'Customer'}!
              Manage your support requests here.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>

        </header>

        <main className="space-y-8 p-6">

          {/* ALERT MESSAGES */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* OVERVIEW */}
          <section id="overview" className="scroll-mt-6">

            <h2 className="mb-5 text-xl font-bold text-slate-800">
              Overview
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {totalTickets}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Open Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-amber-600">
                  {openTickets}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  In Progress
                </p>
                <h3 className="mt-3 text-3xl font-bold text-blue-600">
                  {inProgressTickets}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Resolved Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-green-600">
                  {resolvedTickets}
                </h3>
              </div>

            </div>
          </section>

          {/* CREATE TICKET */}
          <section
            id="create-ticket"
            className="scroll-mt-6 rounded-xl bg-white p-6 shadow-sm"
          >

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Create Support Ticket
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Describe your issue and our support team will assist you.
              </p>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Ticket Title *
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Enter your issue title"
                  required
                  disabled={creating}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category *
                  </label>

                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    disabled={creating}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
                  >
                    <option value="Payment">Payment</option>
                    <option value="Order">Order</option>
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="Account">Account</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority *
                  </label>

                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    disabled={creating}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description *
                </label>

                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Explain your issue in detail..."
                  rows={5}
                  required
                  disabled={creating}
                  className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? 'Creating Ticket...' : 'Submit Ticket'}
              </button>

            </form>
          </section>

          {/* CUSTOMER TICKETS */}
          <section
            id="tickets"
            className="scroll-mt-6 rounded-xl bg-white p-6 shadow-sm"
          >

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  My Support Tickets
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Track and manage your submitted support requests.
                </p>
              </div>

              <button
                onClick={() => {
                  document.getElementById('create-ticket')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + New Ticket
              </button>

            </div>

            {loading ? (

              <p className="py-10 text-center text-slate-500">
                Loading your tickets...
              </p>

            ) : tickets.length === 0 ? (

              <div className="rounded-lg border border-dashed border-slate-300 py-12 text-center">

                <h3 className="text-lg font-semibold text-slate-700">
                  No support tickets yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Create a ticket if you need help from our support team.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[750px] text-left text-sm">

                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-4">Ticket ID</th>
                      <th className="px-4 py-4">Title</th>
                      <th className="px-4 py-4">Category</th>
                      <th className="px-4 py-4">Priority</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Created</th>
                      <th className="px-4 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {tickets.map(ticket => (

                      <tr key={ticket._id || ticket.id || ticket.ticketId}>

                        <td className="px-4 py-4 font-medium text-slate-700">
                          {ticket.ticketId || ticket._id}
                        </td>

                        <td className="max-w-[200px] px-4 py-4 text-slate-800">
                          {ticket.title || 'Untitled'}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {ticket.category || 'Other'}
                        </td>

                        <td className={`px-4 py-4 font-semibold ${getPriorityStyle(ticket.priority)}`}>
                          {ticket.priority || 'Medium'}
                        </td>

                        <td className="px-4 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(ticket.status)}`}>
                            {ticket.status || 'Open'}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-slate-500">
                          {ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleDateString()
                            : '-'}
                        </td>

                        <td className="px-4 py-4">
                          <button
                            onClick={() => {
                              if (!ticket.ticketId) {
                                setError('Ticket ID is missing. Please refresh and try again.')
                                return
                              }

                              navigate(`/tickets/${encodeURIComponent(ticket.ticketId)}`)
                            }}
                            className="font-semibold text-blue-600 hover:text-blue-800"
                          >
                            View Details
                          </button>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </main>
      </div>
    </div>
  )
}

export default Dashboard
