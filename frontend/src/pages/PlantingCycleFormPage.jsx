import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DataState from '../components/DataState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { getAllCropBatches } from '../services/cropBatchService'
import { getAllGrowers } from '../services/growerService'
import { createPlantingCycle } from '../services/plantingCycleService'

export default function PlantingCycleFormPage() {
  const navigate = useNavigate()
  const batches = useLoad(getAllCropBatches)
  const growers = useLoad(getAllGrowers)
  const { notice, busy, attempt, clear } = useNotice()
  const [form, setForm] = useState({ cropBatchId: '', growerId: '', plantingDate: '', trays: '' })
  const [errors, setErrors] = useState({})
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  function submit(event) {
    event.preventDefault()
    const next = {}
    if (!form.cropBatchId) next.cropBatchId = 'Choose a crop batch.'
    if (!form.growerId) next.growerId = 'Choose a grower.'
    if (!form.plantingDate) next.plantingDate = 'Choose the planting date.'
    const trays = Number(form.trays)
    if (!form.trays || !Number.isInteger(trays) || trays < 1) next.trays = 'Enter a whole number of trays, 1 or more.'
    setErrors(next)
    if (Object.keys(next).length) return
    attempt(
      createPlantingCycle({
        plantingDate: form.plantingDate,
        trays,
        cropBatch: { id: form.cropBatchId },
        grower: { id: form.growerId },
      }),
      { onOk: (response) => navigate('/planting-cycles', { state: { notice: { type: 'success', text: response.data } } }) },
    )
  }

  const loading = batches.loading || growers.loading
  const loadError = batches.error || growers.error
  return (
    <>
      <PageHeader kicker="Production" title="New planting cycle">
        Plan a planting for one crop batch and one grower. The server starts every cycle as PLANNED.
      </PageHeader>
      <div className="wrap page-body narrow">
        <p><Link to="/planting-cycles" className="back-link"><Icon name="back" size={18} /> Back to planting cycles</Link></p>
        <Notice notice={notice} onDismiss={clear} />
        <section className="card">
          <DataState loading={loading} error={loadError} hasData={!!(batches.data && growers.data)} onRetry={() => { batches.reload(); growers.reload() }}>
            <form onSubmit={submit} noValidate>
              <Field label="Crop batch" required error={errors.cropBatchId}>
                {(p) => (
                  <select {...p} name="cropBatchId" value={form.cropBatchId} onChange={handleChange}>
                    <option value="">Choose a crop batch…</option>
                    {(batches.data || []).map((b) => <option key={b.id} value={b.id}>{b.batchCode} · {b.cropName} {b.variety}</option>)}
                  </select>
                )}
              </Field>
              <Field label="Grower" required error={errors.growerId}>
                {(p) => (
                  <select {...p} name="growerId" value={form.growerId} onChange={handleChange}>
                    <option value="">Choose a grower…</option>
                    {(growers.data || []).map((g) => <option key={g.id} value={g.id}>{g.firstName} {g.lastName}</option>)}
                  </select>
                )}
              </Field>
              <div className="grid-2 tight">
                <Field label="Planting date" required error={errors.plantingDate} hint="Today or later.">
                  {(p) => <input {...p} type="date" name="plantingDate" value={form.plantingDate} onChange={handleChange} />}
                </Field>
                <Field label="Trays" required error={errors.trays}>
                  {(p) => <input {...p} type="number" min="1" inputMode="numeric" name="trays" value={form.trays} onChange={handleChange} />}
                </Field>
              </div>
              <div className="btn-row">
                <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save planting cycle'}</button>
                <Link to="/planting-cycles" className="btn btn-outline">Cancel</Link>
              </div>
            </form>
          </DataState>
        </section>
      </div>
    </>
  )
}
