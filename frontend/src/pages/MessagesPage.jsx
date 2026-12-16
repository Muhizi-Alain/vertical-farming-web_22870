import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { deleteContactMessage, getContactMessages, setMessageHandled } from '../services/contactService'

const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function MessagesPage() {
  const { isAdmin } = useAuth()
  const { data, loading, error, reload } = useLoad(isAdmin ? getContactMessages : () => Promise.resolve({ data: [] }), [isAdmin])
  const { notice, busy, attempt, clear } = useNotice()
  if (!isAdmin) return <Navigate to="/dashboard" replace />

  const open = (data || []).filter((m) => !m.handled).length

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return
    await attempt(deleteContactMessage(m.id), { onOk: reload })
  }

  return (
    <>
      <PageHeader kicker="Administrator" title="Messages">
        Messages sent from the public Contact page. {data ? `${open} not handled yet.` : ''}
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <DataState loading={loading} error={error} onRetry={reload} hasData={!!data} empty={data && data.length === 0} emptyText="No messages yet.">
          <ul className="messages">
            {(data || []).map((m) => (
              <li key={m.id} className={`card message ${m.handled ? 'is-handled' : ''}`}>
                <div className="message-head">
                  <div>
                    <strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a>
                    <div className="muted">{when(m.receivedAt)}</div>
                  </div>
                  <span className={`badge ${m.handled ? 'badge-harvested' : 'badge-planned'}`}>{m.handled ? 'Handled' : 'New'}</span>
                </div>
                <p className="message-text">{m.message}</p>
                <div className="btn-row">
                  <button type="button" className="btn btn-sm btn-outline" disabled={busy} onClick={() => attempt(setMessageHandled(m.id, !m.handled), { onOk: reload })}>
                    <Icon name="check" size={16} /> {m.handled ? 'Mark as new' : 'Mark as handled'}
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => remove(m)} aria-label={`Delete the message from ${m.name}`}>
                    <Icon name="trash" size={16} /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </DataState>
      </div>
    </>
  )
}
