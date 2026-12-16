import { useEffect } from 'react'
import { Link } from 'react-router-dom'

// Shared frame for the login and sign-up pages: photo panel on the left, form card on the right.
export default function AuthShell({ title, tagline, cardTitle, children }) {
  useEffect(() => {
    document.title = `${cardTitle} · Vertical Farming Web`
  }, [cardTitle])
  return (
    <div className="auth-screen">
      <main className="auth-split">
        <Link to="/" className="auth-brand">Vertical Farming Web</Link>
        <div className="auth-pitch">
          <h1>{title}</h1>
          <p>{tagline}</p>
        </div>
        <section className="auth-card" aria-labelledby="auth-title">
          <h2 id="auth-title">{cardTitle}</h2>
          {children}
        </section>
      </main>
    </div>
  )
}
