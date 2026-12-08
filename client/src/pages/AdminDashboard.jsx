
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'

import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

const API = `${API_BASE_URL}/api`

function AdminDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const token = localStorage.getItem('token')

  let loggedInUser = {}

  try {
    loggedInUser = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    loggedInUser = {}
  }

  const [tickets, setTickets] = useState([])
  const [users, setUsers] = useState([])

  const [loading, setLoading] = useState(true)
  const [usersLoading, setUsersLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [updatingUser, setUpdatingUser] = useState('')
  const [updatingTicket, setUpdatingTicket] = useState('')

  const [userSearch, setUserSearch] = useState('')
  const [ticketSearch, setTicketSearch] = useState('')

  const [roleFilter, setRoleFilter] = useState('all')
  const [ticketFilter, setTicketFilter] = useState('all')

  const staffMembers = users.filter(
    item => item.role === 'staff'
  )

  // FETCH TICKETS
  const fetchTickets = async () => {
    try {
      const response = await fetch(`${API}/tickets/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load tickets')
      }

      setTickets(
        Array.isArray(data) ? data : data.tickets || []
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load users')
      }

      setUsers(
        Array.isArray(data) ? data : data.users || []
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setUsersLoading(false)
    }
  }

  // INITIAL FETCH
  useEffect(() => {
    if (!token || loggedInUser.role !== 'admin') {
      navigate('/login')
      return
    }

    fetchTickets()
    fetchUsers()
  }, [])

  // SIDEBAR SECTION SCROLLING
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

  // REFRESH DASHBOARD
  const handleRefresh = async () => {
    if (refreshing) return

    setRefreshing(true)
    setLoading(true)
    setUsersLoading(true)
    setError('')
    setSuccess('')

    try {
      await Promise.all([
        fetchTickets(),
        fetchUsers()
      ])

      setSuccess('Dashboard data refreshed successfully')
    } finally {
      setRefreshing(false)
    }
  }

  // UPDATE USER ROLE
  const updateUserRole = async (userId, newRole) => {
    try {
      setUpdatingUser(userId)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API}/admin/users/${userId}/role`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ role: newRole })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update role')
      }

      setUsers(previous =>
        previous.map(item =>
          (item._id || item.id) === userId
            ? { ...item, role: newRole }
            : item
        )
      )

      setSuccess('User role updated successfully')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingUser('')
    }
  }

  // ASSIGN TICKET
  const assignTicket = async (ticketId, staffId) => {
    try {
      setUpdatingTicket(ticketId)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API}/tickets/${ticketId}/assign`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ assignedTo: staffId })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to assign ticket')
      }

      await fetchTickets()
      setSuccess('Ticket assigned successfully')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingTicket('')
    }
  }

  // UPDATE TICKET STATUS
  const updateTicketStatus = async (ticketId, status) => {
    try {
      setUpdatingTicket(ticketId)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API}/tickets/${ticketId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update status')
      }

      await fetchTickets()
      setSuccess('Ticket status updated successfully')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingTicket('')
    }
  }

  // EXCEL EXPORT
  const exportExcel = () => {
    const exportData = tickets.map(ticket => ({
      Ticket_ID: ticket.ticketId || ticket._id,
      Title: ticket.title || ticket.subject || '',
      Description: ticket.description || '',
      Status: ticket.status || '',
      Priority: ticket.priority || '',
      Customer:
        ticket.createdBy?.name ||
        ticket.user?.name ||
        '',
      Assigned_Staff:
        ticket.assignedTo?.name ||
        ticket.assignedStaff?.name ||
        '',
      Created_Date: ticket.createdAt
        ? new Date(ticket.createdAt).toLocaleString()
        : ''
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Tickets'
    )

    XLSX.writeFile(
      workbook,
      'SupportSphere_Tickets.xlsx'
    )
  }

  // PDF EXPORT
  const exportPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text('SupportSphere - All Tickets', 14, 18)

    doc.setFontSize(10)
    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      14,
      26
    )

    autoTable(doc, {
      startY: 32,
      head: [[
        'Ticket ID',
        'Title',
        'Status',
        'Priority',
        'Assigned Staff'
      ]],
      body: tickets.map(ticket => [
        String(ticket.ticketId || ticket._id || ''),
        String(ticket.title || ticket.subject || ''),
        String(ticket.status || ''),
        String(ticket.priority || ''),
        String(
          ticket.assignedTo?.name ||
          ticket.assignedStaff?.name ||
          'Not assigned'
        )
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [37, 99, 235]
      }
    })

    doc.save('SupportSphere_Tickets.pdf')
  }

  // FILTER USERS
  const filteredUsers = users.filter(item => {
    const search = userSearch.toLowerCase()

    const matchesSearch =
      (item.name || '').toLowerCase().includes(search) ||
      (item.email || '').toLowerCase().includes(search)

    const matchesRole =
      roleFilter === 'all' || item.role === roleFilter

    return matchesSearch && matchesRole
  })

  // FILTER TICKETS
  const filteredTickets = tickets.filter(ticket => {
    const search = ticketSearch.toLowerCase()

    const matchesSearch =
      (ticket.title || ticket.subject || '')
        .toLowerCase()
        .includes(search) ||
      String(ticket.ticketId || ticket._id || '')
        .toLowerCase()
        .includes(search)

    const matchesStatus =
      ticketFilter === 'all' ||
      (ticket.status || '').toLowerCase() ===
        ticketFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  // STATISTICS
  const totalTickets = tickets.length

  const openTickets = tickets.filter(ticket =>
    ['open', 'new'].includes(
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

  const totalUsers = users.length

  const totalStaff = users.filter(
    item => item.role === 'staff'
  ).length

  const totalCustomers = users.filter(
    item => item.role === 'customer'
  ).length

  const resolutionRate = totalTickets
    ? Math.round((resolvedTickets / totalTickets) * 100)
    : 0

  // STATUS CHART
  const statusData = [
    { name: 'Open', value: openTickets },
    { name: 'In Progress', value: inProgressTickets },
    { name: 'Resolved / Closed', value: resolvedTickets }
  ]

  const chartColors = [
    '#F59E0B',
    '#3B82F6',
    '#10B981'
  ]

  // MONTHLY CHART
  const monthlyData = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date()
      date.setMonth(date.getMonth() - (5 - index))

      const month = date.toLocaleString('default', {
        month: 'short'
      })

      const count = tickets.filter(ticket => {
        if (!ticket.createdAt) return false

        const created = new Date(ticket.createdAt)

        return (
          created.getMonth() === date.getMonth() &&
          created.getFullYear() === date.getFullYear()
        )
      }).length

      return { month, tickets: count }
    }
  )

  // STAFF PERFORMANCE
  const staffPerformance = staffMembers.map(staff => {
    const staffId = staff._id || staff.id

    const assignedCount = tickets.filter(ticket => {
      const assignedId =
        ticket.assignedTo?._id ||
        ticket.assignedTo ||
        ticket.assignedStaff?._id

      return String(assignedId || '') === String(staffId)
    }).length

    const completedCount = tickets.filter(ticket => {
      const assignedId =
        ticket.assignedTo?._id ||
        ticket.assignedTo ||
        ticket.assignedStaff?._id

      const completed = [
        'resolved',
        'closed'
      ].includes((ticket.status || '').toLowerCase())

      return (
        String(assignedId || '') === String(staffId) &&
        completed
      )
    }).length

    return {
      name: staff.name || staff.email || 'Staff',
      assigned: assignedCount,
      completed: completedCount
    }
  })

  // STATUS COLORS
  const getStatusStyle = status => {
    const value = (status || '').toLowerCase()

    if (['resolved', 'closed'].includes(value)) {
      return 'bg-green-100 text-green-700'
    }

    if (value === 'in progress') {
      return 'bg-blue-100 text-blue-700'
    }

    if (['open', 'new'].includes(value)) {
      return 'bg-yellow-100 text-yellow-700'
    }

    return 'bg-slate-100 text-slate-700'
  }

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar role="admin" />

      <main className="min-w-0 flex-1 p-6 lg:p-8">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage users, tickets and support operations
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <button
              onClick={() => setError('')}
              className="ml-3 font-bold"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}

            <button
              onClick={() => setSuccess('')}
              className="ml-3 font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* OVERVIEW */}
        <section
          id="overview"
          className="mb-10 scroll-mt-6"
        >
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            Overview
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Tickets
              </p>
              <h3 className="mt-3 text-3xl font-bold text-slate-800">
                {loading ? '...' : totalTickets}
              </h3>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Open Tickets
              </p>
              <h3 className="mt-3 text-3xl font-bold text-yellow-600">
                {loading ? '...' : openTickets}
              </h3>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Users
              </p>
              <h3 className="mt-3 text-3xl font-bold text-blue-600">
                {usersLoading ? '...' : totalUsers}
              </h3>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Resolution Rate
              </p>
              <h3 className="mt-3 text-3xl font-bold text-green-600">
                {loading ? '...' : `${resolutionRate}%`}
              </h3>
            </div>

          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                In Progress
              </p>
              <h3 className="mt-2 text-2xl font-bold text-blue-600">
                {inProgressTickets}
              </h3>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Resolved / Closed
              </p>
              <h3 className="mt-2 text-2xl font-bold text-green-600">
                {resolvedTickets}
              </h3>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Staff Members
              </p>
              <h3 className="mt-2 text-2xl font-bold text-purple-600">
                {totalStaff}
              </h3>
            </div>

          </div>
        </section>

        {/* ANALYTICS */}
        <section className="mb-10">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            Analytics
          </h2>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 font-semibold text-slate-800">
                Ticket Status Distribution
              </h3>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label
                    >
                      {statusData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={chartColors[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 font-semibold text-slate-800">
                Monthly Ticket Trend
              </h3>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />

                    <Bar
                      dataKey="tickets"
                      fill="#3B82F6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-5 font-semibold text-slate-800">
              Staff Performance
            </h3>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={staffPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="assigned"
                    name="Assigned"
                    fill="#3B82F6"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#10B981"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* USER MANAGEMENT */}
        <section
          id="users"
          className="mb-10 scroll-mt-6 rounded-xl bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                User Management
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View users and manage account roles
              </p>
            </div>

            <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {totalUsers} Users
            </span>
          </div>

          <div className="mb-5 flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search name or email..."
              value={userSearch}
              onChange={event => setUserSearch(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <select
              value={roleFilter}
              onChange={event => setRoleFilter(event.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="customer">Customer</option>
            </select>
          </div>

          {usersLoading ? (
            <p className="py-8 text-center text-slate-500">
              Loading users...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-4">Name</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Current Role</th>
                    <th className="px-4 py-4">Change Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map(item => {
                    const userId = item._id || item.id

                    return (
                      <tr key={userId}>
                        <td className="px-4 py-4 font-medium text-slate-800">
                          {item.name || 'No name'}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {item.email}
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                            {item.role}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <select
                            value={item.role || 'customer'}
                            disabled={
                              updatingUser === userId ||
                              String(userId) === String(
                                loggedInUser._id || loggedInUser.id
                              )
                            }
                            onChange={event =>
                              updateUserRole(userId, event.target.value)
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
                          >
                            <option value="customer">Customer</option>
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    )
                  })}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ALL TICKETS */}
        <section
          id="tickets"
          className="scroll-mt-6 rounded-xl bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                All Support Tickets
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage, assign and update support tickets
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={exportExcel}
                className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                Export Excel
              </button>

              <button
                onClick={exportPDF}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Export PDF
              </button>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search ticket..."
              value={ticketSearch}
              onChange={event => setTicketSearch(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <select
              value={ticketFilter}
              onChange={event => setTicketFilter(event.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="in progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading tickets...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-4">Ticket ID</th>
                    <th className="px-4 py-4">Title</th>
                    <th className="px-4 py-4">Customer</th>
                    <th className="px-4 py-4">Priority</th>
                    <th className="px-4 py-4">Assign Staff</th>
                    <th className="px-4 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.map(ticket => {
                    const ticketId = ticket._id || ticket.id

                    const assignedId =
                      ticket.assignedTo?._id ||
                      ticket.assignedTo ||
                      ticket.assignedStaff?._id ||
                      ''

                    return (
                      <tr key={ticketId}>
                        <td className="px-4 py-4 font-medium text-slate-700">
                          {ticket.ticketId || ticketId}
                        </td>

                        <td className="max-w-[220px] px-4 py-4 text-slate-800">
                          {ticket.title || ticket.subject || 'Untitled'}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {ticket.createdBy?.name ||
                            ticket.user?.name ||
                            ticket.createdBy?.email ||
                            'Customer'}
                        </td>

                        <td className="px-4 py-4 capitalize text-slate-600">
                          {ticket.priority || 'Normal'}
                        </td>

                        <td className="px-4 py-4">
                          <select
                            value={assignedId}
                            disabled={updatingTicket === ticketId}
                            onChange={event =>
                              assignTicket(ticketId, event.target.value)
                            }
                            className="max-w-[170px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          >
                            <option value="">Unassigned</option>

                            {staffMembers.map(staff => (
                              <option
                                key={staff._id || staff.id}
                                value={staff._id || staff.id}
                              >
                                {staff.name || staff.email}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-4">
                          <select
                            value={ticket.status || 'Open'}
                            disabled={updatingTicket === ticketId}
                            onChange={event =>
                              updateTicketStatus(ticketId, event.target.value)
                            }
                            className={`rounded-lg border-0 px-3 py-2 text-xs font-semibold ${getStatusStyle(ticket.status)}`}
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    )
                  })}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No tickets found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-8 border-t border-slate-200 py-5 text-center text-sm text-slate-500">
          SupportSphere Admin Panel
        </div>

      </main>
    </div>
  )
}

export default AdminDashboard
