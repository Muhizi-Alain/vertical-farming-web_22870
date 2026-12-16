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
import {
  createCropFamily,
  deleteCropFamily,
  getAllCropFamilies,
  getUnusedCropFamilies,
  updateCropFamily,
} from '../services/cropFamilyService'

export default function CropFamilyPage() {
  const { isAdmin } = useAuth()
  const [view, setView] = useState('all')
  const { data, loading, error, reload } = useLoad(view === 'all' ? getAllCropFamilies : getUnusedCropFamilies, [view])
  const { notice, busy, attempt, clear } = useNotice()
  const [name, setName] = useState('')
  const [editId, setEditId] = useState(null)
  const [nameError, setNameError] = useState('')

  function reset() {
    setName('')
    setEditId(null)
    setNameError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (!name.trim()) {
      setNameError('Enter a name, for example “Herbs”.')
      return
    }
    setNameError('')
    const body = { name: name.trim() }
    await attempt(editId ? updateCropFamily(editId, body) : createCropFamily(body), {
      success: 'Crop family updated successfully',
      onOk: () => {
        reset()
        reload()
      },
    })
  }

  async function remove(family) {
    if (!window.confirm(`Delete the crop family “${family.name}”?`)) return
    await attempt(deleteCropFamily(family.id), {
      onOk: () => {
        if (editId === family.id) reset()
        reload()
      },
    })
  }

  const rows = data || []
  return (
    <>
      <PageHeader kicker="Farm setup" title="Crop families">
        Categories of crops a grower can be skilled in, such as leafy greens or herbs.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <ReadOnlyNote />
        <div className={isAdmin ? 'split' : 'split split-single'}>
          {isAdmin && (
          <section className="card form-card" aria-labelledby="family-form-title">
            <h2 id="family-form-title">{editId ? 'Edit crop family' : 'Add a crop family'}</h2>
            <form onSubmit={submit} noValidate>
              <Field label="Name" required error={nameError}>
                {(p) => <input {...p} name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />}
              </Field>
              <div className="btn-row">
                <button type="submit" className="btn" disabled={busy}>
                  {editId ? 'Update' : 'Save'}
                </button>
                {editId && (
                  <button type="button" className="btn btn-outline" onClick={reset}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>
          )}

          <section className="card" aria-labelledby="family-list-title">
            <div className="card-head">
              <h2 id="family-list-title">{view === 'all' ? 'All crop families' : 'Crop families no grower holds'}</h2>
              <div className="seg" role="group" aria-label="Which crop families to show">
                <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>All crop families</button>
                <button type="button" aria-pressed={view === 'unused'} onClick={() => setView('unused')}>Unused</button>
              </div>
            </div>
            <DataState
              loading={loading}
              error={error}
              hasData={!!data}
              onRetry={reload}
              empty={rows.length === 0}
              emptyText={view === 'all' ? 'No crop families yet. Add the first one with the form.' : 'Every crop family is held by at least one grower.'}
            >
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((f) => (
                      <tr key={f.id}>
                        <td data-label="Name" className="strong">{f.name}</td>
                        <td className="actions">
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline" onClick={() => { setEditId(f.id); setName(f.name); setNameError('') }} aria-label={`Edit ${f.name}`}>
                            <Icon name="edit" size={16} /> Edit
                          </button>
)}
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(f)} aria-label={`Delete ${f.name}`}>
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
