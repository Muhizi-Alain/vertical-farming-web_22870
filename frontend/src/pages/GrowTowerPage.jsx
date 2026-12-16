import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import ReadOnlyNote from '../components/ReadOnlyNote'
import DataState from '../components/DataState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { createGrowTower, deleteGrowTower, getAllGrowTowers, getFreeGrowTowers, updateGrowTower } from '../services/growTowerService'

const empty = { towerNumber: '', name: '' }

export default function GrowTowerPage() {
  const { isAdmin } = useAuth()
  const [view, setView] = useState('all')
  const { data, loading, error, reload } = useLoad(view === 'all' ? getAllGrowTowers : getFreeGrowTowers, [view])
  const { notice, busy, attempt, clear } = useNotice()
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  function reset() {
    setForm(empty)
    setEditId(null)
    setErrors({})
  }

  async function submit(event) {
    event.preventDefault()
    const next = {}
    const num = Number(form.towerNumber)
    if (form.towerNumber === '' || !Number.isInteger(num) || num < 1) next.towerNumber = 'Enter a whole number from 1 up.'
    if (!form.name.trim()) next.name = 'Enter a name, for example “Tower 5”.'
    setErrors(next)
    if (Object.keys(next).length) return
    const body = { towerNumber: num, name: form.name.trim() }
    await attempt(editId ? updateGrowTower(editId, body) : createGrowTower(body), {
      success: 'Grow tower updated successfully',
      onOk: () => {
        reset()
        reload()
      },
    })
  }

  async function remove(t) {
    if (!window.confirm(`Delete grow tower ${t.towerNumber} (${t.name})?`)) return
    await attempt(deleteGrowTower(t.id), {
      onOk: () => {
        if (editId === t.id) reset()
        reload()
      },
    })
  }

  const rows = data || []
  return (
    <>
      <PageHeader kicker="Farm setup" title="Grow towers">
        The physical towers growers are assigned to. A tower with no grower is free.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <ReadOnlyNote />
        <div className={isAdmin ? 'split' : 'split split-single'}>
          {isAdmin && (
          <section className="card form-card" aria-labelledby="tower-form-title">
            <h2 id="tower-form-title">{editId ? 'Edit grow tower' : 'Add a grow tower'}</h2>
            <form onSubmit={submit} noValidate>
              <Field label="Tower number" required error={errors.towerNumber}>
                {(p) => <input {...p} type="number" min="1" inputMode="numeric" name="towerNumber" value={form.towerNumber} onChange={handleChange} />}
              </Field>
              <Field label="Name" required error={errors.name}>
                {(p) => <input {...p} name="name" value={form.name} onChange={handleChange} autoComplete="off" />}
              </Field>
              <div className="btn-row">
                <button type="submit" className="btn" disabled={busy}>{editId ? 'Update' : 'Save'}</button>
                {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
              </div>
            </form>
          </section>
          )}

          <section className="card" aria-labelledby="tower-list-title">
            <div className="card-head">
              <h2 id="tower-list-title">{view === 'all' ? 'All grow towers' : 'Free grow towers'}</h2>
              <div className="seg" role="group" aria-label="Which grow towers to show">
                <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>All grow towers</button>
                <button type="button" aria-pressed={view === 'free'} onClick={() => setView('free')}>Free grow towers</button>
              </div>
            </div>
            <DataState
              loading={loading}
              error={error}
              hasData={!!data}
              onRetry={reload}
              empty={rows.length === 0}
              emptyText={view === 'all' ? 'No grow towers yet. Add the first one with the form.' : 'No free grow towers: every tower has a grower.'}
            >
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col" className="num">No.</th>
                      <th scope="col">Name</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...rows].sort((a, b) => a.towerNumber - b.towerNumber).map((t) => (
                      <tr key={t.id}>
                        <td data-label="No." className="num strong">{t.towerNumber}</td>
                        <td data-label="Name">{t.name}</td>
                        <td className="actions">
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline" aria-label={`Edit tower ${t.towerNumber}`} onClick={() => { setEditId(t.id); setForm({ towerNumber: String(t.towerNumber), name: t.name }); setErrors({}) }}>
                            <Icon name="edit" size={16} /> Edit
                          </button>
)}
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete tower ${t.towerNumber}`} onClick={() => remove(t)}>
                            <Icon name="trash" size={16} /> Delete
                          </button>
)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataState>
          </section>
        </div>
      </div>
    </>
  )
}
