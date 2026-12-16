import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { readError } from '../../api/api'
import { useAuth } from '../../auth/AuthContext'
import AuthShell from '../../components/AuthShell'
import Field from '../../components/Field'
import IconInput from '../../components/IconInput'
import Notice from '../../components/Notice'
import { registerRequest } from '../../services/authService'

export default function SignupPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address, like name@example.com.'
    if (form.password.length < 8) next.password = 'Use at least 8 characters.'
    if (form.confirm !== form.password) next.confirm = 'The two passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      const response = await registerRequest(form.fullName.trim(), form.email.trim(), form.password)
      navigate('/login', { state: { notice: { type: 'success', text: `${response.data}. You can log in now.` } } })
    } catch (error) {
      setNotice({ type: 'error', text: readError(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Every harvest starts with a record." tagline="Sign up and start growing." cardTitle="Create your account">
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <form onSubmit={submit} noValidate>
        <Field label="Full name" required error={errors.fullName}>
          {(p) => <IconInput {...p} icon="user" placeholder="Enter your full name" autoComplete="name" value={form.fullName} onChange={set('fullName')} />}
        </Field>
        <Field label="Email address" required error={errors.email}>
          {(p) => <IconInput {...p} icon="mail" type="email" placeholder="Enter your email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" required error={errors.password} hint="At least 8 characters.">
          {(p) => <IconInput {...p} icon="lock" password placeholder="Enter your password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </Field>
        <Field label="Confirm password" required error={errors.confirm}>
          {(p) => <IconInput {...p} icon="lock" password placeholder="Confirm your password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
        </Field>
        <button type="submit" className="btn btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="auth-alt">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthShell>
  )
}
