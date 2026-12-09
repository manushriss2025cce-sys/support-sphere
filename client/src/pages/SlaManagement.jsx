
import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function SlaManagement() {
  const [slaData, setSlaData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchSlaData = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('token')

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/sla-overview`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch SLA data')
      }

      setSlaData(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSlaData()
  }, [])

  const summary = slaData?.summary || {}

  const cards = [
    {
      title: 'Total Active Tickets',
      value: summary.totalActiveTickets ?? 0,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Response Overdue',
      value: summary.responseOverdue ?? 0,
      color: 'bg-orange-50 text-orange-700',
    },
    {
      title: 'Resolution Overdue',
      value: summary.resolutionOverdue ?? 0,
      color: 'bg-red-50 text-red-700',
    },
    {
      title: 'Overall On Track',
      value: summary.onTrack ?? 0,
      color: 'bg-green-50 text-green-700',
    },
  ]

  const formatDate = (date) => {
    if (!date) return 'Not set'

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getTicketRows = () => {
    if (!slaData) return []

    const tickets = new Map()

    const addTickets = (list, type) => {
      ;(list || []).forEach(ticket => {
        const id = ticket._id

        if (!tickets.has(id)) {
          tickets.set(id, {
            ...ticket,
            slaTypes: [],
          })
        }

        const existing = tickets.get(id)

        if (!existing.slaTypes.includes(type)) {
          existing.slaTypes.push(type)
        }
      })
    }

    addTickets(slaData.responseOverdue, 'Response Overdue')
    addTickets(slaData.resolutionOverdue, 'Resolution Overdue')
    addTickets(slaData.onTrack, 'On Track')

    return Array.from(tickets.values())
  }

  const ticketRows = getTicketRows()

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-700'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-700'
      case 'Low':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  const getSlaStyle = (status) => {
    if (status === 'Breached') {
      return 'bg-red-100 text-red-700'
    }

    if (status === 'Met') {
      return 'bg-blue-100 text-blue-700'
    }

    if (status === 'Not Set') {
      return 'bg-slate-100 text-slate-600'
    }

    return 'bg-green-100 text-green-700'
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="admin" />

      <main className="min-w-0 flex-1 p-6 md:p-8">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              SLA Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor ticket response and resolution deadlines.
            </p>
          </div>

          <button
            onClick={fetchSlaData}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !slaData ? (
          <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading SLA information...
          </div>
        ) : (
          <>
            {/* SUMMARY CARDS */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map(card => (
                <div
                  key={card.title}
                  className="rounded-xl bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <h2 className="text-3xl font-bold text-slate-800">
                      {card.value}
                    </h2>

                    <span
                      className={`rounded-lg px-3 py-2 text-xs font-semibold ${card.color}`}
                    >
                      {card.title === 'Overall On Track' ? 'Healthy' : 'SLA'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* TICKET TABLE */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800">
                  Ticket SLA Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Customer, staff assignment and SLA deadline information.
                </p>
              </div>

              {ticketRows.length === 0 ? (
                <div className="py-10 text-center text-slate-500">
                  No active tickets found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1250px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-4">Ticket ID</th>
                        <th className="px-4 py-4">Title</th>
                        <th className="px-4 py-4">Customer</th>
                        <th className="px-4 py-4">Assigned Staff</th>
                        <th className="px-4 py-4">Priority</th>
                        <th className="px-4 py-4">Ticket Status</th>
                        <th className="px-4 py-4">Response Deadline</th>
                        <th className="px-4 py-4">Response SLA</th>
                        <th className="px-4 py-4">Resolution Deadline</th>
                        <th className="px-4 py-4">Resolution SLA</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {ticketRows.map(ticket => (
                        <tr
                          key={ticket._id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-4 py-4 font-semibold text-blue-600">
                            {ticket.ticketId || 'N/A'}
                          </td>

                          <td className="px-4 py-4 text-slate-700">
                            {ticket.title}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {ticket.customerName || ticket.createdBy?.name || 'Unknown'}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {ticket.assignedStaffName || ticket.assignedTo?.name || 'Not Assigned'}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(ticket.priority)}`}
                            >
                              {ticket.priority || 'Medium'}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {ticket.status}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {formatDate(ticket.responseDueAt)}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getSlaStyle(ticket.responseSlaStatus)}`}
                            >
                              {ticket.responseSlaStatus || 'Not Set'}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {formatDate(ticket.resolutionDueAt)}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getSlaStyle(ticket.resolutionSlaStatus)}`}
                            >
                              {ticket.resolutionSlaStatus || 'Not Set'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default SlaManagement
