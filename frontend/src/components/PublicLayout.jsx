import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Brand from './Brand'
import Icon from './Icon'

const links = [
  ['/', 'Home', true],
  ['/blog', 'Blog'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const main = useRef(null)

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <Brand />
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'close' : 'menu'} />
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
          <div id="site-nav" className={`site-nav ${open ? 'is-open' : ''}`}>
            <nav aria-label="Main">
              <ul>
                {links.map(([to, label, end]) => (
                  <li key={to}><NavLink to={to} end={end}>{label}</NavLink></li>
                ))}
              </ul>
            </nav>
            <div className="auth-links">
              {user ? (
                <>
                  <Link className="btn btn-sm btn-lime" to="/dashboard">Open dashboard</Link>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={logout}>Log out</button>
                </>
              ) : (
                <>
                  <Link className="btn btn-sm btn-ghost" to="/login">Log in</Link>
                  <Link className="btn btn-sm btn-lime" to="/signup">Sign up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">Vertical Farming Web</p>
            <p>A web application for recording the crop batches, growers, grow towers, planting cycles and harvests of an indoor vertical farm.</p>
          </div>
          <nav aria-label="Footer">
            <p className="footer-title">Explore</p>
            <ul>
              {links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="Account">
            <p className="footer-title">Account</p>
            <ul>
              {user ? <li><Link to="/dashboard">Dashboard</Link></li> : (<><li><Link to="/login">Log in</Link></li><li><Link to="/signup">Sign up</Link></li></>)}
            </ul>
          </nav>
        </div>
        <div className="wrap footer-base">Muhizi Alain · 22870 · AUCA Web Technology and Internet</div>
      </footer>
    </>
  )
}
