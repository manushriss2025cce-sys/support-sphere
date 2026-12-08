
import { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import NotificationBell from './NotificationBell.jsx'

function Sidebar({ role = 'customer' }) {
  const navigate = useNavigate()
  const location = useLocation()

  const [desktopOpen, setDesktopOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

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
    { label: 'AI Assistant', path: '/ai-assistant' },
    { label: 'Settings', path: '/settings' }
  ]

  const isItemActive = (path) => {
    const [pathname, hash] = path.split('#')

    if (location.pathname !== pathname) return false
    if (hash) return location.hash === `#${hash}`

    return !location.hash
  }

  const closeMobile = () => {
    setMobileOpen(false)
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

  const sidebarContent = (
    <>
      {/* LOGO */}
      <div className="flex items-center justify-between border-b border-slate-700 px-6 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">
            SupportSphere
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Intelligent Support System
          </p>
        </div>

        {/* DESKTOP CLOSE */}
        <button
          onClick={() => setDesktopOpen(false)}
          className="hidden rounded-lg px-2 py-1 text-xl text-slate-300 hover:bg-slate-800 hover:text-white md:block"
          title="Hide menu"
          aria-label="Hide menu"
        >
          ✕
        </button>

        {/* MOBILE CLOSE */}
        <button
          onClick={closeMobile}
          className="text-2xl text-white md:hidden"
          aria-label="Close menu"
        >
          ✕
        </button>
      </div>

      {/* ROLE */}
      <div className="border-b border-slate-700 px-6 py-4">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Logged in as
        </p>
        <p className="mt-1 font-semibold capitalize">{role}</p>
      </div>

      {/* NOTIFICATIONS */}
      <div className="border-b border-slate-700 px-4 py-4">
        <NotificationBell />
      </div>

      {/* MAIN MENU */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {visibleItems.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            onClick={closeMobile}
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
            onClick={closeMobile}
            className={() => linkClass(item.path)}
          >
            {item.label}
          </NavLink>
        ))}

        <button
          onClick={handleLogout}
          className="mt-2 w-full rounded-lg bg-red-600 px-4 py-3 text-left text-sm font-semibold text-white hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      {desktopOpen && (
        <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-slate-900 text-white md:flex">
          {sidebarContent}
        </aside>
      )}

      {/* DESKTOP SHOW MENU - SYMBOL ONLY */}
      {!desktopOpen && (
        <button
          onClick={() => setDesktopOpen(true)}
          className="fixed left-4 top-4 z-40 hidden rounded-lg bg-slate-900 px-3 py-2 text-xl text-white shadow-lg hover:bg-slate-800 md:block"
          title="Show menu"
          aria-label="Show menu"
        >
          ☰
        </button>
      )}

      {/* MOBILE SHOW MENU - SYMBOL ONLY */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-slate-900 px-3 py-2 text-xl text-white shadow-lg md:hidden"
        aria-label="Open menu"
      >
        ☰
      </button>

      {/* MOBILE BACKDROP */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* MOBILE SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-72 max-w-[85vw] flex-col overflow-y-auto bg-slate-900 text-white shadow-xl transition-transform duration-300 md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  )
}

export default Sidebar
