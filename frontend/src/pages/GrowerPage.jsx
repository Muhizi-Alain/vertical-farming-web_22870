import { useState } from 'react'
import { Link } from 'react-router-dom'
import CropFamilyPicker from '../components/CropFamilyPicker'
import { useAuth } from '../auth/AuthContext'
import ReadOnlyNote from '../components/ReadOnlyNote'
import DataState from '../components/DataState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { getAllCropFamilies } from '../services/cropFamilyService'
import { createGrower, deleteGrower, getAllGrowers, updateGrower } from '../services/growerService'
import { getFreeGrowTowers } from '../services/growTowerService'

const empty = { firstName: '', lastName: '', phone: '' }

export default function GrowerPage() {
  const { isAdmin } = useAuth()
  const { data, loading, error, reload } = useLoad(getAllGrowers)
  const towers = useLoad(getFreeGrowTowers)
  const families = useLoad(getAllCropFamilies)
  const { notice, busy, attempt, clear } = useNotice()
  const [form, setForm] = useState(empty)
  const [towerId, setTowerId] = useState('')
  const [familyIds, setFamilyIds] = useState([])
  const [editId, setEditId] = useState(null)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  function reset() {
    setForm(empty)
    setTowerId('')
    setFamilyIds([])
    setEditId(null)
    setErrors({})
  }

  async function submit(event) {
    event.preventDefault()
    const next = {}
    if (!form.firstName.trim()) next.firstName = 'Enter the first name.'
    if (!form.lastName.trim()) next.lastName = 'Enter the last name.'
    if (!form.phone.trim()) next.phone = 'Enter a phone number.'
    setErrors(next)
    if (Object.keys(next).length) return
    const body = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim() }
    if (!editId) {
      if (towerId) body.growTower = { id: towerId }
      body.cropFamilies = familyIds.map((id) => ({ id }))
    }
    await attempt(editId ? updateGrower(editId, body) : createGrower(body), {
      success: 'Grower updated successfully',
      onOk: () => {
        reset()
        reload()
        towers.reload()
      },
    })
  }

  async function remove(g) {
    if (!window.confirm(`Delete grower ${g.firstName} ${g.lastName}?`)) return
    await attempt(deleteGrower(g.id), {
      onOk: () => {
        if (editId === g.id) reset()
        reload()
        towers.reload()
      },
    })
  }

  const rows = data || []
  return (
    <>
      <PageHeader kicker="People" title="Growers">
        The people who tend the crops. Each grower is assigned to one grow tower and holds one or more crop families.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <ReadOnlyNote />
        <div className={isAdmin ? 'split' : 'split split-single'}>
          {isAdmin && (
          <section className="card form-card" aria-labelledby="grower-form-title">
            <h2 id="grower-form-title">{editId ? 'Edit grower' : 'Add a grower'}</h2>
            <form onSubmit={submit} noValidate>
              <Field label="First name" required error={errors.firstName}>
                {(p) => <input {...p} name="firstName" value={form.firstName} onChange={handleChange} autoComplete="off" />}
              </Field>
              <Field label="Last name" required error={errors.lastName}>
                {(p) => <input {...p} name="lastName" value={form.lastName} onChange={handleChange} autoComplete="off" />}
              </Field>
              <Field label="Phone" required error={errors.phone}>
                {(p) => <input {...p} type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="off" />}
              </Field>
              {editId ? (
                <p className="hint">Name and phone can be edited here. Change the grow tower or add crop families on the grower’s own page.</p>
              ) : (
                <>
                  <Field label="Grow tower" hint="Optional. Only free towers are listed.">
                    {(p) => (
                      <select {...p} value={towerId} onChange={(e) => setTowerId(e.target.value)}>
                        <option value="">No grow tower yet</option>
                        {(towers.data || []).map((t) => (
                          <option key={t.id} value={t.id}>Tower {t.towerNumber} · {t.name}</option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <CropFamilyPicker families={families.data || []} selectedIds={familyIds} onChange={setFamilyIds} />
                </>
              )}
              <div className="btn-row">
                <button type="submit" className="btn" disabled={busy}>{editId ? 'Update' : 'Save'}</button>
                {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
              </div>
            </form>
          </section>
          )}

          <section className="card" aria-labelledby="grower-list-title">
            <div className="card-head"><h2 id="grower-list-title">All growers</h2></div>
            <DataState
              loading={loading}
              error={error}
              hasData={!!data}
              onRetry={reload}
              empty={rows.length === 0}
              emptyText="No growers yet. Add the first one with the form."
            >
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Grow tower</th>
                      <th scope="col">Crop families</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((g) => (
                      <tr key={g.id}>
                        <td data-label="Name" className="strong"><Link to={`/growers/${g.id}`}>{g.firstName} {g.lastName}</Link></td>
                        <td data-label="Phone">{g.phone}</td>
                        <td data-label="Grow tower">{g.growTower ? `Tower ${g.growTower.towerNumber}` : '-'}</td>
                        <td data-label="Crop families">
                          {g.cropFamilies?.length ? (
                            <ul className="chips chips-inline">{g.cropFamilies.map((c) => <li className="chip" key={c.id}>{c.name}</li>)}</ul>
                          ) : '-'}
                        </td>
                        <td className="actions">
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline" aria-label={`Edit ${g.firstName} ${g.lastName}`} onClick={() => { setEditId(g.id); setForm({ firstName: g.firstName, lastName: g.lastName, phone: g.phone }); setErrors({}) }}>
                            <Icon name="edit" size={16} /> Edit
                          </button>
)}
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete ${g.firstName} ${g.lastName}`} onClick={() => remove(g)}>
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
