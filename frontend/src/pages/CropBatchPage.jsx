import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ReadOnlyNote from '../components/ReadOnlyNote'
import DataState from '../components/DataState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { createCropBatch, deleteCropBatch, getAllCropBatches, searchCropBatches, updateCropBatch } from '../services/cropBatchService'

const empty = { cropName: '', variety: '', batchCode: '', supplier: '' }
const labels = { cropName: 'Crop name', variety: 'Variety', batchCode: 'Batch code', supplier: 'Supplier' }

export default function CropBatchPage() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const { data, loading, error, reload } = useLoad(
    () => (activeSearch ? searchCropBatches(activeSearch) : getAllCropBatches()),
    [activeSearch],
  )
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
    Object.keys(empty).forEach((k) => {
      if (!form[k].trim()) next[k] = `Enter the ${labels[k].toLowerCase()}.`
    })
    setErrors(next)
    if (Object.keys(next).length) return
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    await attempt(editId ? updateCropBatch(editId, body) : createCropBatch(body), {
      success: 'Crop batch updated successfully',
      onOk: () => {
        reset()
        reload()
      },
    })
  }

  async function remove(b) {
    if (!window.confirm(`Delete crop batch ${b.batchCode}?`)) return
    await attempt(deleteCropBatch(b.id), {
      onOk: () => {
        if (editId === b.id) reset()
        reload()
      },
    })
  }

  function runSearch(event) {
    event.preventDefault()
    setActiveSearch(search.trim())
  }

  const rows = data || []
  return (
    <>
      <PageHeader kicker="Farm setup" title="Crop batches">
        Each batch is a lot of seed for one crop. Its batch code is unique and links to its harvest history.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <ReadOnlyNote />
        <div className={isAdmin ? 'split' : 'split split-single'}>
          {isAdmin && (
          <section className="card form-card" aria-labelledby="batch-form-title">
            <h2 id="batch-form-title">{editId ? 'Edit crop batch' : 'Add a crop batch'}</h2>
            <form onSubmit={submit} noValidate>
              {Object.keys(empty).map((k) => (
                <Field key={k} label={labels[k]} required error={errors[k]}>
                  {(p) => <input {...p} name={k} value={form[k]} onChange={handleChange} autoComplete="off" />}
                </Field>
              ))}
              <div className="btn-row">
                <button type="submit" className="btn" disabled={busy}>{editId ? 'Update' : 'Save'}</button>
                {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
              </div>
            </form>
          </section>
          )}

          <section className="card" aria-labelledby="batch-list-title">
            <div className="card-head">
              <h2 id="batch-list-title">{activeSearch ? `Crop batches for “${activeSearch}”` : 'All crop batches'}</h2>
            </div>
            <form className="search-bar" onSubmit={runSearch} role="search">
              <label htmlFor="batch-search" className="sr-only">Search by crop name</label>
              <input id="batch-search" type="search" placeholder="Search by crop name, e.g. Lettuce" value={search} onChange={(e) => setSearch(e.target.value)} />
              <button type="submit" className="btn"><Icon name="search" size={18} /> Search</button>
              <button type="button" className="btn btn-outline" onClick={() => { setSearch(''); setActiveSearch('') }}>Show all</button>
            </form>
            <DataState
              loading={loading}
              error={error}
              hasData={!!data}
              onRetry={reload}
              empty={rows.length === 0}
              emptyText={activeSearch ? 'No crop batch found for that crop name.' : 'No crop batches yet. Add the first one with the form.'}
            >
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Batch code</th>
                      <th scope="col">Crop</th>
                      <th scope="col">Variety</th>
                      <th scope="col">Supplier</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((b) => (
                      <tr key={b.id}>
                        <td data-label="Batch code" className="strong mono">{b.batchCode}</td>
                        <td data-label="Crop">{b.cropName}</td>
                        <td data-label="Variety">{b.variety}</td>
                        <td data-label="Supplier">{b.supplier}</td>
                        <td className="actions">
                          <Link className="btn btn-sm btn-outline" to={`/crop-batches/${encodeURIComponent(b.batchCode)}/harvest-records`} aria-label={`Harvest history of ${b.batchCode}`}>
                            <Icon name="history" size={16} /> History
                          </Link>
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline" aria-label={`Edit ${b.batchCode}`} onClick={() => { setEditId(b.id); setForm({ cropName: b.cropName, variety: b.variety, batchCode: b.batchCode, supplier: b.supplier }); setErrors({}) }}>
                            <Icon name="edit" size={16} /> Edit
                          </button>
)}
                          {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete ${b.batchCode}`} onClick={() => remove(b)}>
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
