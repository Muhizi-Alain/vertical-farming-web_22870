import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import useLoad from '../hooks/useLoad'
import { getAllCropBatches } from '../services/cropBatchService'
import { getPlantingCyclesByStatus } from '../services/plantingCycleService'

// The API lists harvest records per crop batch, so this page is a doorway:
// open a batch history, or pick a harvested cycle to record a harvest on.
export default function HarvestRecordsPage() {
  const navigate = useNavigate()
  const batches = useLoad(getAllCropBatches)
  const harvested = useLoad(() => getPlantingCyclesByStatus('HARVESTED'))
  const [code, setCode] = useState('')
  const rows = harvested.data || []

  return (
    <>
      <PageHeader kicker="Production" title="Harvest records">
        Harvest records belong to a harvested planting cycle and are listed by crop batch.
      </PageHeader>
      <div className="wrap page-body">
        <div className="grid-2">
          <section className="card" aria-labelledby="hr-batch">
            <h2 id="hr-batch">See a batch’s history</h2>
            <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (code) navigate(`/crop-batches/${encodeURIComponent(code)}/harvest-records`) }}>
              <label htmlFor="hr-code">Crop batch</label>
              <div className="inline-row">
                <select id="hr-code" value={code} onChange={(e) => setCode(e.target.value)}>
                  <option value="">Choose a crop batch…</option>
                  {(batches.data || []).map((b) => <option key={b.id} value={b.batchCode}>{b.batchCode} · {b.cropName}</option>)}
                </select>
                <button type="submit" className="btn" disabled={!code}>Open history</button>
              </div>
            </form>
            {batches.error && <p className="error-text" role="alert">{batches.error}</p>}
          </section>
          <section className="card" aria-labelledby="hr-cycles">
            <h2 id="hr-cycles">Harvested cycles</h2>
            <p className="muted">Open one to write its harvest record.</p>
            <DataState loading={harvested.loading} error={harvested.error} hasData={!!harvested.data} onRetry={harvested.reload} empty={rows.length === 0} emptyText="No cycle has been harvested yet.">
              <ul className="link-list">
                {rows.map((c) => (
                  <li key={c.id}>
                    <Link to={`/planting-cycles/${c.id}`}>
                      <span>{c.plantingDate} · {c.cropBatch?.batchCode}</span>
                      <StatusBadge status={c.status} />
                      <Icon name="arrow" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </DataState>
          </section>
        </div>
      </div>
    </>
  )
}
