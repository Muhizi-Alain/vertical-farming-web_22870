import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DataState from '../components/DataState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { getAllCropBatches } from '../services/cropBatchService'
import { getAllGrowers } from '../services/growerService'
import { createHarvestRecord } from '../services/harvestRecordService'
import { getPlantingCycle, updatePlantingCycle } from '../services/plantingCycleService'

const emptyHarvest = { qualityGrade: '', notes: '', kilograms: '' }

export default function PlantingCycleDetailPage() {
  const { id } = useParams()
  const cycle = useLoad(() => getPlantingCycle(id), [id])
  const batches = useLoad(getAllCropBatches)
  const growers = useLoad(getAllGrowers)
  const { notice, busy, attempt, clear } = useNotice()
  const [harvest, setHarvest] = useState(emptyHarvest)
  const [errors, setErrors] = useState({})
  const [editing, setEditing] = useState(false)
  const [edit, setEdit] = useState({ plantingDate: '', trays: '', cropBatchId: '', growerId: '' })

  const c = cycle.data
  useEffect(() => {
    if (c) setEdit({ plantingDate: c.plantingDate, trays: String(c.trays), cropBatchId: c.cropBatch?.id || '', growerId: c.grower?.id || '' })
  }, [c])

  function saveHarvest(e) {
    e.preventDefault()
    const next = {}
    if (!harvest.qualityGrade.trim()) next.qualityGrade = 'Enter the quality grade, for example “Grade A”.'
    const kg = Number(harvest.kilograms)
    if (harvest.kilograms === '' || !Number.isInteger(kg) || kg < 0) next.kilograms = 'Enter the kilograms as a whole number.'
    setErrors(next)
    if (Object.keys(next).length) return
    attempt(createHarvestRecord(id, { qualityGrade: harvest.qualityGrade.trim(), notes: harvest.notes.trim(), kilograms: kg }), {
      onOk: () => setHarvest(emptyHarvest),
    })
  }

  function saveEdit(e) {
    e.preventDefault()
    attempt(
      updatePlantingCycle(id, {
        plantingDate: edit.plantingDate,
        trays: Number(edit.trays),
        cropBatch: { id: edit.cropBatchId },
        grower: { id: edit.growerId },
      }),
      { success: 'Planting cycle updated successfully', onOk: () => { setEditing(false); cycle.reload() } },
    )
  }

  const setE = (e) => setEdit((v) => ({ ...v, [e.target.name]: e.target.value }))

  return (
    <>
      <PageHeader kicker="Planting cycle" title={c ? `Cycle of ${c.plantingDate}` : 'Planting cycle'}>
        {c ? 'Details of this cycle and its harvest records.' : 'Loading the planting cycle…'}
      </PageHeader>
      <div className="wrap page-body">
        <p><Link to="/planting-cycles" className="back-link"><Icon name="back" size={18} /> Back to planting cycles</Link></p>
        <Notice notice={notice} onDismiss={clear} />
        <DataState loading={cycle.loading} error={cycle.error} hasData={!!c} onRetry={cycle.reload} empty={!c} emptyText="This planting cycle could not be found.">
          {c && (
            <>
              <section className="card" aria-labelledby="cycle-facts">
                <div className="card-head">
                  <h2 id="cycle-facts">Cycle details</h2>
                  <StatusBadge status={c.status} />
                </div>
                <dl className="facts">
                  <div><dt>Planting date</dt><dd>{c.plantingDate}</dd></div>
                  <div><dt>Trays</dt><dd>{c.trays}</dd></div>
                  <div><dt>Crop batch</dt><dd>{c.cropBatch ? `${c.cropBatch.cropName} ${c.cropBatch.variety} · ${c.cropBatch.batchCode}` : '-'}</dd></div>
                  <div><dt>Grower</dt><dd>{c.grower ? <Link to={`/growers/${c.grower.id}`}>{c.grower.firstName} {c.grower.lastName}</Link> : '-'}</dd></div>
                </dl>
                {!editing ? (
                  <button type="button" className="btn btn-outline" onClick={() => setEditing(true)}><Icon name="edit" size={16} /> Edit cycle</button>
                ) : (
                  <form onSubmit={saveEdit} className="edit-box">
                    <h3>Edit cycle</h3>
                    <p className="hint">The status cannot be edited here. Use the status buttons on the planting cycles list.</p>
                    <div className="grid-2 tight">
                      <Field label="Planting date" required>{(p) => <input {...p} type="date" name="plantingDate" value={edit.plantingDate} onChange={setE} />}</Field>
                      <Field label="Trays" required>{(p) => <input {...p} type="number" min="1" name="trays" value={edit.trays} onChange={setE} />}</Field>
                      <Field label="Crop batch" required>
                        {(p) => <select {...p} name="cropBatchId" value={edit.cropBatchId} onChange={setE}>{(batches.data || []).map((b) => <option key={b.id} value={b.id}>{b.batchCode} · {b.cropName}</option>)}</select>}
                      </Field>
                      <Field label="Grower" required>
                        {(p) => <select {...p} name="growerId" value={edit.growerId} onChange={setE}>{(growers.data || []).map((g) => <option key={g.id} value={g.id}>{g.firstName} {g.lastName}</option>)}</select>}
                      </Field>
                    </div>
                    <div className="btn-row">
                      <button type="submit" className="btn" disabled={busy}>Update</button>
                      <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
                    </div>
                  </form>
                )}
              </section>

              <section className="card" aria-labelledby="harvest-title">
                <h2 id="harvest-title">Harvest record</h2>
                {c.status === 'HARVESTED' ? (
                  <form onSubmit={saveHarvest} noValidate>
                    <p className="hint">The server sets the recorded date.</p>
                    <div className="grid-2 tight">
                      <Field label="Quality grade" required error={errors.qualityGrade}>
                        {(p) => <input {...p} value={harvest.qualityGrade} onChange={(e) => setHarvest((h) => ({ ...h, qualityGrade: e.target.value }))} autoComplete="off" />}
                      </Field>
                      <Field label="Kilograms" required error={errors.kilograms}>
                        {(p) => <input {...p} type="number" min="0" inputMode="numeric" value={harvest.kilograms} onChange={(e) => setHarvest((h) => ({ ...h, kilograms: e.target.value }))} />}
                      </Field>
                    </div>
                    <Field label="Notes">
                      {(p) => <textarea {...p} rows="3" value={harvest.notes} onChange={(e) => setHarvest((h) => ({ ...h, notes: e.target.value }))} />}
                    </Field>
                    <button type="submit" className="btn" disabled={busy}>Save harvest record</button>
                  </form>
                ) : (
                  <p className="state state-empty">Harvest records are only for HARVESTED planting cycles</p>
                )}
                {c.cropBatch && (
                  <p className="after-form">
                    <Link to={`/crop-batches/${encodeURIComponent(c.cropBatch.batchCode)}/harvest-records`}>
                      See all the harvest records of this crop batch <Icon name="arrow" size={16} />
                    </Link>
                  </p>
                )}
              </section>
            </>
          )}
        </DataState>
      </div>
    </>
  )
}
