
import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import Sidebar from '../components/Sidebar.jsx'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('All')

  const fetchLogs = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('token')

      const response = await fetch(`${API_BASE_URL}/api/audit-logs`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load audit logs')
      }

      setLogs(data.logs || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        log.action?.toLowerCase().includes(searchText) ||
        log.description?.toLowerCase().includes(searchText) ||
        log.performedBy?.name?.toLowerCase().includes(searchText) ||
        log.performedBy?.email?.toLowerCase().includes(searchText) ||
        log.targetId?.toString().toLowerCase().includes(searchText)

      const matchesAction =
        actionFilter === 'All' || log.action === actionFilter

      return matchesSearch && matchesAction
    })
  }, [logs, search, actionFilter])

  const clearFilters = () => {
    setSearch('')
    setActionFilter('All')
  }

  const handleExportExcel = () => {
    if (filteredLogs.length === 0) {
      alert('No audit logs available to export.')
      return
    }

    const exportData = filteredLogs.map((log) => ({
      Action: log.action,
      Description: log.description,
      'Performed By': log.performedBy?.name || 'Unknown',
      Email: log.performedBy?.email || '',
      Role: log.performedBy?.role || '',
      'Target ID': log.targetId || '',
      'Target Type': log.targetType || '',
      'Date & Time': new Date(log.createdAt).toLocaleString()
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)

    worksheet['!cols'] = [
      { wch: 25 },
      { wch: 60 },
      { wch: 20 },
      { wch: 30 },
      { wch: 15 },
      { wch: 28 },
      { wch: 18 },
      { wch: 25 }
    ]

    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Audit Logs')

    XLSX.writeFile(workbook, 'SupportSphere_Audit_Logs.xlsx')
  }

  const handleExportPDF = () => {
    if (filteredLogs.length === 0) {
      alert('No audit logs available to export.')
      return
    }

    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.text('SupportSphere', 14, 15)

      doc.setFontSize(14)
      doc.setFont('helvetica', 'normal')
      doc.text('Audit Activity Report', 14, 24)

      doc.setFontSize(10)
      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        14,
        32
      )

      doc.text(
        `Total Activities: ${filteredLogs.length}`,
        14,
        39
      )

      const tableData = filteredLogs.map((log) => [
        log.action || '',
        log.description || '',
        log.performedBy?.name || 'Unknown',
        log.performedBy?.role || '',
        log.performedBy?.email || '',
        new Date(log.createdAt).toLocaleString()
      ])

      autoTable(doc, {
        startY: 46,
        head: [[
          'Action',
          'Description',
          'Performed By',
          'Role',
          'Email',
          'Date & Time'
        ]],
        body: tableData,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 3,
          overflow: 'linebreak'
        },
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: 255,
          fontStyle: 'bold'
        },
        columnStyles: {
          0: { cellWidth: 43 },
          1: { cellWidth: 75 },
          2: { cellWidth: 35 },
          3: { cellWidth: 20 },
          4: { cellWidth: 48 },
          5: { cellWidth: 45 }
        },
        margin: {
          left: 14,
          right: 14,
          bottom: 18
        },
        didDrawPage: (data) => {
          const pageHeight = doc.internal.pageSize.height
          const pageWidth = doc.internal.pageSize.width

          doc.setFontSize(8)
          doc.text(
            `Page ${data.pageNumber}`,
            pageWidth - 25,
            pageHeight - 8
          )
        }
      })

      doc.save('SupportSphere_Audit_Logs.pdf')
    } catch (err) {
      console.error('PDF export failed:', err)
      alert('Unable to export PDF. Please try again.')
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="admin" />

      <main className="flex-1 p-6 md:p-8">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Audit Logs
            </h1>
            <p className="mt-2 text-gray-500">
              Track important activities performed in SupportSphere.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchLogs}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            <button
              onClick={handleExportExcel}
              disabled={loading || filteredLogs.length === 0}
              className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              Export to Excel
            </button>

            <button
              onClick={handleExportPDF}
              disabled={loading || filteredLogs.length === 0}
              className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              Download PDF
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Activity Logs</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-800">
              {logs.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Filtered Activities</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-600">
              {filteredLogs.length}
            </h2>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-800">
            Search & Filters
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket ID, username, email or description..."
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="All">All Actions</option>
              <option value="TICKET_CREATED">Ticket Created</option>
              <option value="TICKET_ASSIGNED">Ticket Assigned</option>
              <option value="TICKET_STATUS_UPDATED">Status Updated</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Clear Filters
          </button>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-semibold text-gray-800">
              Activity History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Showing {filteredLogs.length} of {logs.length} activities
            </p>
          </div>

          {loading ? (
            <p className="p-6 text-gray-500">Loading audit logs...</p>
          ) : error ? (
            <p className="p-6 text-red-600">{error}</p>
          ) : filteredLogs.length === 0 ? (
            <p className="p-6 text-gray-500">
              No matching audit logs found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Action</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Performed By</th>
                    <th className="px-5 py-4">Date & Time</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {log.action}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {log.description}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {log.performedBy?.name || 'Unknown'}
                        <div className="text-xs text-gray-400">
                          {log.performedBy?.role || ''}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}

export default AuditLogs
