import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

// stops people who are not logged in from opening the dashboard
// the server still checks the real rules, this only avoids pages that would give 401
export default function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) {
    return (
      <div className="state" role="status" style={{ margin: '4rem auto', maxWidth: '24rem' }}>
        <span className="spinner" aria-hidden="true" />
        Checking your session…
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
