import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../../components/Field'
import Icon from '../../components/Icon'
import Notice from '../../components/Notice'
import PageHeader from '../../components/PageHeader'
import { contactEmail } from '../../config/site'
import useNotice from '../../hooks/useNotice'
import { sendContactMessage } from '../../services/contactService'

const faqs = [
  ['Can anyone create an account?', 'Yes. Signing up always creates a grower account. Administrator accounts are set up by the farm operator and can never be created from the sign-up form.'],
  ['What can a grower do?', 'A grower can see all the farm’s records, plan and update planting cycles, change their status, and write harvest records. Anything else is done by an administrator.'],
  ['Is the farm’s data public?', 'No. Crop batches, growers, cycles and harvests are only visible after logging in. The public pages only explain vertical farming and the project.'],
  ['I cannot log in. What do I do?', 'Check the email and password first. There is no self-service password reset yet, so if you are locked out, send a message here and the administrator can help.'],
  ['Are the photos and videos from a real farm?', 'The photos are illustrative images and the video is made by a third party. This site does not publish results or statistics about any particular farm.'],
  ['Who reads my message?', 'Administrators read messages in their dashboard. Please do not send passwords or other private details.'],
]

const start = { name: '', email: '', message: '', website: '' }

export default function ContactPage() {
  const [form, setForm] = useState(start)
  const [errors, setErrors] = useState({})
  const { notice, busy, attempt, clear, fail } = useNotice()
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address, like name@example.com.'
    if (form.message.trim().length < 10) next.message = 'Write at least 10 characters.'
    if (form.message.length > 2000) next.message = 'Keep the message under 2000 characters.'
    setErrors(next)
    if (Object.keys(next).length) {
      fail('Please fix the highlighted fields.')
      return
    }
    await attempt(sendContactMessage({ ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() }), {
      success: 'Message sent',
      onOk: () => setForm(start),
    })
  }

  return (
    <>
      <PageHeader kicker="Contact" title="Get in touch">Questions about the project or about using the site? Write to us.</PageHeader>
      <div className="wrap page-body">
        <div className="grid-2 contact-grid">
          <section className="card">
            <h2>Send a message</h2>
            <Notice notice={notice} onDismiss={clear} />
            <form onSubmit={submit} noValidate>
              <Field label="Your name" required error={errors.name}>
                {(p) => <input {...p} autoComplete="name" value={form.name} onChange={set('name')} />}
              </Field>
              <Field label="Email address" required error={errors.email}>
                {(p) => <input {...p} type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} />}
              </Field>
              <Field label="Message" required error={errors.message} hint={`${form.message.length} / 2000 characters`}>
                {(p) => <textarea {...p} rows="6" maxLength={2000} value={form.message} onChange={set('message')} />}
              </Field>
              <div className="trap" aria-hidden="true">
                <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
              </div>
              <button type="submit" className="btn" disabled={busy}><Icon name="send" size={18} /> {busy ? 'Sending…' : 'Send message'}</button>
            </form>
          </section>

          <div>
            <section className="card">
              <h2>Project</h2>
              <p>Muhizi Alain, student ID 22870<br />AUCA, Web Technology and Internet</p>
              {contactEmail && <p><a className="btn btn-outline" href={`mailto:${contactEmail}`}><Icon name="mail" size={18} /> Email the project</a></p>}
            </section>
            <section className="card">
              <h2>Already have an account?</h2>
              <p>Log in to reach your dashboard, or create a grower account.</p>
              <div className="btn-row">
                <Link className="btn" to="/login">Log in</Link>
                <Link className="btn btn-outline" to="/signup">Sign up</Link>
              </div>
            </section>
          </div>
        </div>

        <section className="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Common questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  )
}
