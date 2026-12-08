
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function StaffDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const [tickets, setTickets] = useState([])
  const [myAssignedTickets, setMyAssignedTickets] = useState([])
  const [staffMembers, setStaffMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [assignedLoading, setAssignedLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingTicket, setUpdatingTicket] = useState('')
  const [assigningTicket, setAssigningTicket] = useState('')

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const statuses = [
    'Open',
    'Assigned',
    'In Progress',
    'Resolved',
    'Closed'
  ]

  // FETCH ALL TICKETS
  const fetchTickets = async () => {
    try {
      setError('')

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch tickets')
      }

      setTickets(data.tickets || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // FETCH MY ASSIGNED TICKETS
  const fetchMyAssignedTickets = async () => {
    try {
      setAssignedLoading(true)

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/my-assigned`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch assigned tickets')
      }

      setMyAssignedTickets(data.tickets || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setAssignedLoading(false)
    }
  }

  // FETCH STAFF MEMBERS
  const fetchStaffMembers = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/tickets/staff-members`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch staff members')
      }

      setStaffMembers(data.staffMembers || [])
    } catch (err) {
      setError(err.message)
    }
  }

  // INITIAL LOAD
  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    fetchTickets()
    fetchStaffMembers()
    fetchMyAssignedTickets()
  }, [])

  // SIDEBAR SECTION NAVIGATION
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

  // UPDATE TICKET STATUS
  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      setError('')
      setSuccess('')
      setUpdatingTicket(ticketId)

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/${ticketId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update ticket')
      }

      const updatedTicket = data.ticket

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.ticketId === ticketId
            ? { ...ticket, ...updatedTicket }
            : ticket
        )
      )

      setMyAssignedTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.ticketId === ticketId
            ? { ...ticket, ...updatedTicket }
            : ticket
        )
      )

      setSuccess(`Ticket ${ticketId} status updated to ${newStatus}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingTicket('')
    }
  }

  // ASSIGN TICKET TO STAFF
  const handleAssignTicket = async (ticketId, staffId) => {
    if (!staffId) return

    try {
      setError('')
      setSuccess('')
      setAssigningTicket(ticketId)

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/${ticketId}/assign`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            staffId
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to assign ticket')
      }

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.ticketId === ticketId
            ? {
                ...ticket,
                assignedTo: data.ticket.assignedTo,
                status: data.ticket.status
              }
            : ticket
        )
      )

      await fetchMyAssignedTickets()

      setSuccess(`Ticket ${ticketId} assigned successfully!`)
    } catch (err) {
      setError(err.message)
    } finally {
      setAssigningTicket('')
    }
  }

  // SEARCH AND FILTER
  const filteredTickets = tickets.filter((ticket) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      ticket.ticketId?.toLowerCase().includes(searchText) ||
      ticket.title?.toLowerCase().includes(searchText) ||
      ticket.createdBy?.name?.toLowerCase().includes(searchText) ||
      ticket.assignedTo?.name?.toLowerCase().includes(searchText)

    const matchesStatus =
      statusFilter === 'All' || ticket.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // MY ASSIGNED TICKET FILTER
  const filteredAssignedTickets = myAssignedTickets.filter((ticket) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      ticket.ticketId?.toLowerCase().includes(searchText) ||
      ticket.title?.toLowerCase().includes(searchText) ||
      ticket.createdBy?.name?.toLowerCase().includes(searchText)

    const matchesStatus =
      statusFilter === 'All' || ticket.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // DASHBOARD COUNTS
  const counts = [
    {
      title: 'Total Tickets',
      count: tickets.length
    },
    {
      title: 'Open Tickets',
      count: tickets.filter((t) => t.status === 'Open').length
    },
    {
      title: 'Assigned Tickets',
      count: tickets.filter((t) => t.status === 'Assigned').length
    },
    {
      title: 'In Progress',
      count: tickets.filter((t) => t.status === 'In Progress').length
    },
    {
      title: 'Resolved',
      count: tickets.filter((t) => t.status === 'Resolved').length
    }
  ]

  // TICKET TABLE COMPONENT
  const renderAssignedTable = (ticketList) => (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b text-sm text-slate-500">
            <th className="p-3">Ticket ID</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Title</th>
            <th className="p-3">Category</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Status</th>
            <th className="p-3">Date</th>
          </tr>
        </thead>

        <tbody>
          {ticketList.map((ticket) => (
            <tr
              key={ticket._id}
              className="border-b last:border-0 hover:bg-slate-50"
            >
              <td className="p-3">
                <button
                  onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {ticket.ticketId}
                </button>
              </td>

              <td className="p-3">
                <p className="font-medium text-slate-800">
                  {ticket.createdBy?.name || 'Unknown'}
                </p>
                <p className="text-xs text-slate-500">
                  {ticket.createdBy?.email || ''}
                </p>
              </td>

              <td className="p-3">{ticket.title}</td>
              <td className="p-3">{ticket.category}</td>
              <td className="p-3">{ticket.priority}</td>

              <td className="p-3">
                <select
                  value={ticket.status}
                  disabled={updatingTicket === ticket.ticketId}
                  onChange={(e) =>
                    handleStatusUpdate(ticket.ticketId, e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>

              <td className="p-3 text-sm text-slate-500">
                {new Date(ticket.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-100">

      {/* STAFF SIDEBAR */}
      <Sidebar role="staff" />

      {/* MAIN CONTENT */}
      <div className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="bg-white px-6 py-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Staff Dashboard
          </h1>

          <p className="mt-1 text-slate-500">
            Welcome, {user.name || 'Staff Member'}! Manage customer support tickets.
          </p>
        </header>

        <main className="mx-auto max-w-7xl p-6">

          {/* SUMMARY CARDS */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {counts.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <p className="text-sm text-slate-500">
                  {item.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  {item.count}
                </h2>
              </div>
            ))}
          </div>

          {/* MY ASSIGNED TICKETS */}
          <section
            id="assigned"
            className="mt-8 scroll-mt-6 rounded-xl bg-white p-8 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  My Assigned Tickets
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Tickets assigned specifically to you.
                </p>
              </div>

              <button
                onClick={fetchMyAssignedTickets}
                disabled={assignedLoading}
                className="rounded-lg border border-blue-600 px-5 py-2 font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
              >
                {assignedLoading ? 'Loading...' : 'Refresh Assigned'}
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-blue-50 p-5">
                <p className="text-sm text-blue-700">
                  My Total Assigned Tickets
                </p>
                <h3 className="mt-2 text-3xl font-bold text-blue-900">
                  {myAssignedTickets.length}
                </h3>
              </div>

              <div className="rounded-lg bg-green-50 p-5">
                <p className="text-sm text-green-700">
                  My Resolved Tickets
                </p>
                <h3 className="mt-2 text-3xl font-bold text-green-900">
                  {myAssignedTickets.filter(
                    (ticket) => ticket.status === 'Resolved'
                  ).length}
                </h3>
              </div>
            </div>

            {assignedLoading ? (
              <p className="mt-6 text-slate-500">
                Loading your assigned tickets...
              </p>
            ) : filteredAssignedTickets.length === 0 ? (
              <div className="mt-6 rounded-lg bg-slate-50 p-8 text-center">
                <p className="font-medium text-slate-700">
                  No assigned tickets found.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Tickets assigned to you will appear here.
                </p>
              </div>
            ) : (
              renderAssignedTable(filteredAssignedTickets)
            )}

            <p className="mt-4 text-sm text-slate-500">
              Showing {filteredAssignedTickets.length} of {myAssignedTickets.length} assigned tickets
            </p>
          </section>

          {/* ALL CUSTOMER TICKETS */}
          <section
            id="tickets"
            className="mt-8 scroll-mt-6 rounded-xl bg-white p-8 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  All Customer Tickets
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  View, assign and manage customer support requests.
                </p>
              </div>

              <button
                onClick={() => {
                  fetchTickets()
                  fetchStaffMembers()
                  fetchMyAssignedTickets()
                }}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Ticket ID, title or customer..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="All">All Statuses</option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* SUCCESS MESSAGE */}
            {success && (
              <p className="mt-5 rounded-lg bg-green-100 p-3 text-green-700">
                {success}
              </p>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <p className="mt-5 rounded-lg bg-red-100 p-3 text-red-700">
                {error}
              </p>
            )}

            {/* ALL TICKET TABLE */}
            {loading ? (
              <p className="mt-6 text-slate-500">
                Loading customer tickets...
              </p>
            ) : filteredTickets.length === 0 ? (
              <p className="mt-6 text-slate-500">
                No tickets found.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-sm text-slate-500">
                      <th className="p-3">Ticket ID</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Title</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Priority</th>
                      <th className="p-3">Assigned To</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr
                        key={ticket._id}
                        className="border-b last:border-0 hover:bg-slate-50"
                      >
                        <td className="p-3">
                          <button
                            onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            {ticket.ticketId}
                          </button>
                        </td>

                        <td className="p-3">
                          <p className="font-medium text-slate-800">
                            {ticket.createdBy?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ticket.createdBy?.email || ''}
                          </p>
                        </td>

                        <td className="p-3">{ticket.title}</td>
                        <td className="p-3">{ticket.category}</td>
                        <td className="p-3">{ticket.priority}</td>

                        {/* ASSIGN STAFF */}
                        <td className="p-3">
                          <select
                            value={ticket.assignedTo?._id || ''}
                            disabled={assigningTicket === ticket.ticketId}
                            onChange={(e) =>
                              handleAssignTicket(ticket.ticketId, e.target.value)
                            }
                            className="min-w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            <option value="">Unassigned</option>

                            {staffMembers.map((staff) => (
                              <option key={staff._id} value={staff._id}>
                                {staff.name}
                              </option>
                            ))}
                          </select>

                          {assigningTicket === ticket.ticketId && (
                            <p className="mt-1 text-xs text-blue-600">
                              Assigning...
                            </p>
                          )}
                        </td>

                        {/* STATUS */}
                        <td className="p-3">
                          <select
                            value={ticket.status}
                            disabled={updatingTicket === ticket.ticketId}
                            onChange={(e) =>
                              handleStatusUpdate(ticket.ticketId, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          {updatingTicket === ticket.ticketId && (
                            <p className="mt-1 text-xs text-blue-600">
                              Updating...
                            </p>
                          )}
                        </td>

                        <td className="p-3 text-sm text-slate-500">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-4 text-sm text-slate-500">
              Showing {filteredTickets.length} of {tickets.length} tickets
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Available staff members: {staffMembers.length}
            </p>
          </section>

        </main>
      </div>
    </div>
  )
}

export default StaffDashboard
