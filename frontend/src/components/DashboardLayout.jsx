import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Brand from './Brand'
import Icon from './Icon'

const nav = [
  ['/dashboard', 'Overview', 'layers', true],
  ['/planting-cycles', 'Planting cycles', 'calendar'],
  ['/harvest-records', 'Harvest records', 'basket'],
  ['/crop-batches', 'Crop batches', 'box'],
  ['/growers', 'Growers', 'users'],
  ['/crop-families', 'Crop families', 'leaf'],
  ['/grow-towers', 'Grow towers', 'tower'],
]
const adminNav = [['/messages', 'Messages', 'mail']]

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout, isAdmin } = useAuth()
  const main = useRef(null)

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  async function signOut() {
    await logout()
    navigate('/')
  }

  return (
    <div className="dash">
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="dash-top">
        <Brand to="/dashboard" />
        <div className="dash-user">
          <span className="dash-who">
            <strong>{user.fullName}</strong>
            <span className={`role-tag ${isAdmin ? 'role-admin' : 'role-grower'}`}>{isAdmin ? 'Administrator' : 'Grower'}</span>
          </span>
          <Link className="btn btn-sm btn-ghost" to="/">Public site</Link>
          <button type="button" className="btn btn-sm btn-ghost" onClick={signOut}>Log out</button>
        </div>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="dash-nav" onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? 'close' : 'menu'} />
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
      </header>
      <div className="dash-body">
        <nav id="dash-nav" className={`dash-side ${open ? 'is-open' : ''}`} aria-label="Dashboard">
          <ul>
            {(isAdmin ? [...nav, ...adminNav] : nav).map(([to, label, icon, end]) => (
              <li key={to}>
                <NavLink to={to} end={end}><Icon name={icon} size={18} />{label}</NavLink>
              </li>
            ))}
          </ul>
          <div className="side-mobile">
            <p><strong>{user.fullName}</strong>{user.fullName !== (isAdmin ? 'Administrator' : 'Grower') && ` · ${isAdmin ? 'Administrator' : 'Grower'}`}</p>
            <div className="btn-row">
              <Link className="btn btn-sm btn-ghost" to="/">Public site</Link>
              <button type="button" className="btn btn-sm btn-ghost" onClick={signOut}>Log out</button>
            </div>
          </div>
          {!isAdmin && <p className="side-note">Your grower account can plan cycles, change their status and record harvests. Other records are view-only.</p>}
        </nav>
        <main id="main" ref={main} tabIndex={-1} className="dash-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
