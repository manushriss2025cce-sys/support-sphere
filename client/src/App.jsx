
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import TicketDetails from './pages/TicketDetails.jsx'
import StaffDashboard from './pages/StaffDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Profile from './pages/Profile.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import AuditLogs from './pages/AuditLogs.jsx'
import SlaManagement from './pages/SlaManagement.jsx'
import AIAssistant from './pages/AIAssistant.jsx'
import Settings from './pages/Settings.jsx'

// HOME
function Home() {
  const token = localStorage.getItem('token')

  return token
    ? <Navigate to="/dashboard" replace />
    : <Navigate to="/login" replace />
}

// ROLE-BASED DASHBOARD
function RoleBasedDashboard() {
  const token = localStorage.getItem('token')

  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    user = {}
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (user.role === 'admin') {
    return <AdminDashboard />
  }

  if (user.role === 'staff') {
    return <StaffDashboard />
  }

  return <Dashboard />
}

// PROFILE PROTECTION
function ProtectedProfile() {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <Profile />
}

// AUDIT LOGS - ADMIN ONLY
function ProtectedAuditLogs() {
  const token = localStorage.getItem('token')

  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    user = {}
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <AuditLogs />
}

// SLA MANAGEMENT - ADMIN AND STAFF
function ProtectedSlaManagement() {
  const token = localStorage.getItem('token')

  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    user = {}
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (!['admin', 'staff'].includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <SlaManagement />
}

// AI ASSISTANT - ALL LOGGED-IN USERS
function ProtectedAIAssistant() {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <AIAssistant />
}

// SETTINGS - ALL LOGGED-IN USERS
function ProtectedSettings() {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <Settings />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* ROLE-BASED DASHBOARD */}
        <Route
          path="/dashboard"
          element={<RoleBasedDashboard />}
        />

        {/* PROFILE */}
        <Route
          path="/profile"
          element={<ProtectedProfile />}
        />

        {/* AUDIT LOGS */}
        <Route
          path="/audit-logs"
          element={<ProtectedAuditLogs />}
        />

        {/* SLA MANAGEMENT */}
        <Route
          path="/sla-management"
          element={<ProtectedSlaManagement />}
        />

        {/* AI ASSISTANT */}
        <Route
          path="/ai-assistant"
          element={<ProtectedAIAssistant />}
        />

        {/* SETTINGS */}
        <Route
          path="/settings"
          element={<ProtectedSettings />}
        />

        {/* TICKET DETAILS */}
        <Route
          path="/tickets/:ticketId"
          element={<TicketDetails />}
        />

        {/* STAFF DASHBOARD */}
        <Route
          path="/staff-dashboard"
          element={<StaffDashboard />}
        />

        {/* FALLBACK */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
