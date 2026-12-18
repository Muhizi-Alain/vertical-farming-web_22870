import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DataState from '../components/DataState'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { changeUserRole, getAllUsers } from '../services/userService'

export default function UsersPage() {
  const { isAdmin, user: me } = useAuth()
  const { data, loading, error, reload } = useLoad(isAdmin ? getAllUsers : () => Promise.resolve({ data: [] }), [isAdmin])
  const { notice, busy, attempt, clear } = useNotice()
  if (!isAdmin) return <Navigate to="/dashboard" replace />

  async function change(u) {
    const next = u.role === 'ADMIN' ? 'GROWER' : 'ADMIN'
    const ok = window.confirm(next === 'ADMIN'
      ? `Make ${u.fullName} an administrator? They will be able to change and delete everything.`
      : `Make ${u.fullName} a grower? They will lose administrator rights.`)
    if (ok) await attempt(changeUserRole(u.id, next), { onOk: reload })
  }

  return (
    <>
      <PageHeader kicker="Administrator" title="Accounts">
        Everyone who can sign in. A role change applies the next time that person signs in.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <section className="card" aria-labelledby="users-title">
          <h2 id="users-title" className="list-title">Accounts <span className="count">{data ? data.length : 0}</span></h2>
          <DataState loading={loading} error={error} onRetry={reload} hasData={!!data} empty={data && data.length === 0} emptyText="No accounts yet.">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(data || []).map((u) => {
                    const self = me && u.email.toLowerCase() === me.email.toLowerCase()
                    return (
                      <tr key={u.id}>
                        <td data-label="Name">{u.fullName}{self && <span className="muted"> (you)</span>}</td>
                        <td data-label="Email">{u.email}</td>
                        <td data-label="Role"><span className={`role-tag role-${u.role.toLowerCase()}`}>{u.role}</span></td>
                        <td className="actions" data-label="Actions">
                          {self ? <span className="muted">Your own role cannot be changed</span> : (
                            <button type="button" className="btn btn-sm btn-outline" disabled={busy} onClick={() => change(u)}>
                              {u.role === 'ADMIN' ? 'Make grower' : 'Make administrator'}
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </DataState>
        </section>
      </div>
    </>
  )
}
