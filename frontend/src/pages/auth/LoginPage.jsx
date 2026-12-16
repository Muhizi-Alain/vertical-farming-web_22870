import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { readError } from '../../api/api'
import { useAuth } from '../../auth/AuthContext'
import AuthShell from '../../components/AuthShell'
import Field from '../../components/Field'
import IconInput from '../../components/IconInput'
import Notice from '../../components/Notice'

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(location.state?.notice || null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.email.trim()) next.email = 'Enter your email address.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await login(form.email.trim(), form.password)
      const from = location.state?.from
      navigate(from && from !== '/login' ? from : '/dashboard', { replace: true })
    } catch (error) {
      setNotice({ type: 'error', text: readError(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Every harvest starts with a record." tagline="Log in and continue growing." cardTitle="Log in to your account">
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <form onSubmit={submit} noValidate>
        <Field label="Email address" required error={errors.email}>
          {(p) => <IconInput {...p} icon="mail" type="email" placeholder="Enter your email" autoComplete="username" inputMode="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />}
        </Field>
        <Field label="Password" required error={errors.password}>
          {(p) => <IconInput {...p} icon="lock" password placeholder="Enter your password" autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />}
        </Field>
        <button type="submit" className="btn btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="auth-alt">Don’t have an account? <Link to="/signup">Sign up</Link></p>
    </AuthShell>
  )
}
