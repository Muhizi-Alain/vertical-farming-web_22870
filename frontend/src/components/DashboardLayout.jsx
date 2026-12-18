import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getContactMessages } from '../services/contactService'
import { getPlantingCycleStats } from '../services/plantingCycleService'
import Brand from './Brand'
import Icon from './Icon'

const nav = [
  { to: '/dashboard', label: 'Overview', icon: 'layers', end: true },
  { to: '/planting-cycles', label: 'Planting cycles', icon: 'calendar', count: 'active' },
  { to: '/harvest-records', label: 'Harvest records', icon: 'basket' },
  { to: '/crop-batches', label: 'Crop batches', icon: 'box' },
  { to: '/growers', label: 'Growers', icon: 'users' },
  { to: '/crop-families', label: 'Crop families', icon: 'leaf' },
  { to: '/grow-towers', label: 'Grow towers', icon: 'tower' },
  { to: '/messages', label: 'Messages', icon: 'mail', count: 'messages', admin: true },
  { to: '/users', label: 'Accounts', icon: 'users', admin: true },
]

const tabs = [
  { to: '/dashboard', label: 'Overview', icon: 'layers', end: true },
  { to: '/planting-cycles', label: 'Planting', icon: 'calendar' },
  { to: '/harvest-records', label: 'Harvest', icon: 'basket' },
]

const periods = [
  ['all', 'All time'],
  ['365', 'Last 12 months'],
  ['90', 'Last 90 days'],
  ['30', 'Last 30 days'],
]

function crumbs(pathname) {
  const base = [{ label: 'Dashboard', to: '/dashboard' }]
  if (pathname === '/dashboard') return [...base, { label: 'Overview' }]
  const section = nav.find((n) => n.to !== '/dashboard' && (pathname === n.to || pathname.startsWith(`${n.to}/`)))
  if (!section) return base
  const list = [...base, { label: section.label, to: section.to }]
  if (pathname === '/planting-cycles/new') list.push({ label: 'New cycle' })
  else if (matchPath('/crop-batches/:code/harvest-records', pathname)) list.push({ label: 'Harvest history' })
  else if (pathname !== section.to) list.push({ label: 'Details' })
  else list[list.length - 1] = { label: section.label }
  return list
}

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export default function DashboardLayout() {
  const { user, logout, isAdmin } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('vfw.sidebar') === 'collapsed')
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('all')
  const [refreshKey, setRefreshKey] = useState(0)
  const [counts, setCounts] = useState({ active: 0, messages: 0 })
  const main = useRef(null)
  const search = useRef(null)
  const menuBtn = useRef(null)
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  useEffect(() => {
    setOpen(false)
    setQuery('')
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    localStorage.setItem('vfw.sidebar', collapsed ? 'collapsed' : 'open')
  }, [collapsed])

  // numbers for the menu badges: cycles still running, and messages not handled yet (admin)
  useEffect(() => {
    let alive = true
    getPlantingCycleStats()
      .then((r) => {
        const by = Object.fromEntries((r.data || []).map(([s, n]) => [s, n]))
        alive && setCounts((c) => ({ ...c, active: (by.PLANNED || 0) + (by.GROWING || 0) }))
      })
      .catch(() => {})
    if (isAdmin) {
      getContactMessages()
        .then((r) => alive && setCounts((c) => ({ ...c, messages: (r.data || []).filter((m) => !m.handled).length })))
        .catch(() => {})
    }
    return () => {
      alive = false
    }
  }, [pathname, refreshKey, isAdmin])

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCollapsed(false)
        setOpen(true)
        setTimeout(() => search.current?.focus(), 50)
      } else if (e.key === 'Escape' && open) {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const items = useMemo(() => nav.filter((n) => !n.admin || isAdmin), [isAdmin])
  const matches = items.filter((n) => n.label.toLowerCase().includes(query.trim().toLowerCase()))
  const trail = crumbs(pathname)
  const onOverview = pathname === '/dashboard'

  async function signOut() {
    await logout()
    navigate('/')
  }

  return (
    <div className={`dash ${collapsed ? 'is-collapsed' : ''}`}>
      <a className="skip-link" href="#main">Skip to main content</a>
      {open && <div className="dash-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside id="dash-side" className={`dash-side ${open ? 'is-open' : ''}`}>
        <div className="dash-panel">
          <div className="panel-top">
            <Brand to="/dashboard" />
            <button type="button" className="panel-btn panel-collapse" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'} aria-expanded={!collapsed} aria-controls="dash-side">
              <Icon name="panel" size={20} />
            </button>
            <button type="button" className="panel-btn panel-close" onClick={() => setOpen(false)} aria-label="Close the menu">
              <Icon name="close" size={20} />
            </button>
          </div>

          <div className="side-search">
            <Icon name="search" size={18} />
            <input
              ref={search}
              type="search"
              placeholder="Search pages"
              aria-label="Search dashboard pages"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches[0]) navigate(matches[0].to)
              }}
            />
            <kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </div>
          <button type="button" className="panel-btn side-search-icon" onClick={() => { setCollapsed(false); setTimeout(() => search.current?.focus(), 50) }} aria-label="Search pages">
            <Icon name="search" size={20} />
          </button>

          <nav aria-label="Dashboard pages">
            <p className="side-label" id="menu-label">Menu</p>
            <ul aria-labelledby="menu-label">
              {matches.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} title={n.label}>
                    <Icon name={n.icon} size={19} />
                    <span className="lbl">{n.label}</span>
                    {n.count && counts[n.count] > 0 && (
                      <span className="nav-count">{counts[n.count]}<span className="sr-only"> {n.count === 'active' ? 'in progress' : 'not handled'}</span></span>
                    )}
                  </NavLink>
                </li>
              ))}
              {matches.length === 0 && <li className="side-empty" role="status">No page matches “{query}”.</li>}
            </ul>
          </nav>

          <div className="side-bottom">
            {!isAdmin && <p className="side-note">Your grower account can plan cycles, change their status and record harvests. Other records are view-only.</p>}
            <div className="side-divider" />
            <ul className="side-links">
              <li><Link to="/" title="Public site"><Icon name="globe" size={19} /><span className="lbl">Public site</span></Link></li>
              <li><Link to="/contact" title="Contact and help"><Icon name="help" size={19} /><span className="lbl">Contact and help</span></Link></li>
              <li><button type="button" onClick={signOut} title="Log out"><Icon name="logout" size={19} /><span className="lbl">Log out</span></button></li>
            </ul>
            <div className="user-card">
              <span className="avatar" aria-hidden="true">{initials(user.fullName)}</span>
              <span className="user-meta">
                <strong>{user.fullName}</strong>
                <span className="user-email">{user.email}</span>
                <span className={`role-tag ${isAdmin ? 'role-admin' : 'role-grower'}`}>{isAdmin ? 'Administrator' : 'Grower'}</span>
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="dash-col">
        <header className="dash-bar">
          <div className="bar-row">
            <button ref={menuBtn} type="button" className="bar-btn bar-menu" onClick={() => setOpen(true)} aria-label="Open the menu" aria-expanded={open} aria-controls="dash-side">
              <Icon name="menu" size={20} />
            </button>
            <nav aria-label="Breadcrumb" className="crumbs">
              <ol>
                {trail.map((c, i) => (
                  <li key={`${c.label}-${i}`}>
                    {i > 0 && <Icon name="chevron" size={14} />}
                    {c.to && i < trail.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="bar-row bar-tools">
            <nav aria-label="Views" className="view-tabs">
              {tabs.map((t) => (
                <NavLink key={t.to} to={t.to} end={t.end}><Icon name={t.icon} size={18} /><span>{t.label}</span></NavLink>
              ))}
            </nav>
            <div className="bar-actions">
              <button type="button" className="bar-btn" onClick={() => setRefreshKey((k) => k + 1)} aria-label="Refresh the data on this page" title="Refresh">
                <Icon name="refresh" size={20} />
              </button>
              {onOverview && (
                <label className="period">
                  <Icon name="calendar" size={18} />
                  <span className="sr-only">Period for the harvest figures</span>
                  <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                    {periods.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <Icon name="chevron" size={16} />
                </label>
              )}
              {pathname !== '/planting-cycles/new' && (
                <Link className="btn btn-lime bar-primary" to="/planting-cycles/new"><Icon name="plus" size={18} /><span>New planting cycle</span></Link>
              )}
            </div>
          </div>
        </header>
        <main id="main" ref={main} tabIndex={-1} className="dash-main">
          <Outlet key={refreshKey} context={{ period }} />
        </main>
      </div>
    </div>
  )
}
