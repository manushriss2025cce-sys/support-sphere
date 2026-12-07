
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import NotificationBell from './NotificationBell.jsx'

function Sidebar({ role = 'customer' }) {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      roles: ['customer', 'staff', 'admin']
    },
    {
      label: 'My Assigned Tickets',
      path: '/dashboard#assigned',
      roles: ['staff']
    },
    {
      label: 'All Customer Tickets',
      path: '/dashboard#tickets',
      roles: ['staff']
    },
    {
      label: 'My Support Tickets',
      path: '/dashboard#tickets',
      roles: ['customer']
    },
    {
      label: 'Create Ticket',
      path: '/dashboard#create-ticket',
      roles: ['customer']
    },
    {
      label: 'User Management',
      path: '/dashboard#users',
      roles: ['admin']
    },
    {
      label: 'All Tickets',
      path: '/dashboard#tickets',
      roles: ['admin']
    },
    {
      label: 'SLA Management',
      path: '/sla-management',
      roles: ['admin', 'staff']
    },
    {
      label: 'Audit Logs',
      path: '/audit-logs',
      roles: ['admin']
    },
    {
      label: 'My Profile',
      path: '/profile',
      roles: ['customer', 'staff', 'admin']
    }
  ]

  const visibleItems = menuItems.filter(item =>
    item.roles.includes(role)
  )

  const bottomItems = [
    {
      label: 'AI Assistant',
      path: '/ai-assistant'
    },
    {
      label: 'Settings',
      path: '/settings'
    }
  ]

  const isItemActive = (path) => {
    const [pathname, hash] = path.split('#')

    if (location.pathname !== pathname) return false

    if (hash) return location.hash === `#${hash}`

    return !location.hash
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const linkClass = (path) => {
    const active = isItemActive(path)

    return `block rounded-lg px-4 py-3 text-sm font-medium transition ${
      active
        ? 'bg-blue-600 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`
  }

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-slate-900 text-white">

      {/* LOGO */}
      <div className="border-b border-slate-700 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-wide">
          SupportSphere
        </h1>

        <p className="mt-1 text-xs text-slate-400">
          Intelligent Support System
        </p>
      </div>

      {/* ROLE */}
      <div className="border-b border-slate-700 px-6 py-4">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Logged in as
        </p>

        <p className="mt-1 font-semibold capitalize">
          {role}
        </p>
      </div>

      {/* NOTIFICATIONS - BELOW HEADING */}
      <div className="border-b border-slate-700 px-4 py-4">
        <NotificationBell />
      </div>

      {/* MAIN MENU */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {visibleItems.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            className={() => linkClass(item.path)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* BOTTOM MENU */}
      <div className="space-y-1 border-t border-slate-700 px-3 py-4">
        {bottomItems.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            className={() => linkClass(item.path)}
          >
            {item.label}
          </NavLink>
        ))}

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="mt-2 w-full rounded-lg bg-red-600 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Logout
        </button>
      </div>

    </aside>
  )
}

export default Sidebar
