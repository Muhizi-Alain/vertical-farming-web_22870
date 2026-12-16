import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import StatusActions from '../components/StatusActions'
import StatusBadge from '../components/StatusBadge'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { getAllGrowers } from '../services/growerService'
import {
  cancelGrowerDay,
  changePlantingCycleStatus,
  deletePlantingCycle,
  getAllPlantingCycles,
  getPlantingCyclesBetween,
  getPlantingCyclesByStatus,
} from '../services/plantingCycleService'

const STATUSES = ['PLANNED', 'GROWING', 'HARVESTED', 'FAILED']

export default function PlantingCyclePage() {
  const { isAdmin } = useAuth()
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [range, setRange] = useState(null)
  const [rangeError, setRangeError] = useState('')
  const growers = useLoad(getAllGrowers)
  const [cancel, setCancel] = useState({ growerId: '', date: '' })
  const location = useLocation()
  const { notice, busy, attempt, clear } = useNotice(location.state?.notice ?? null)

  // Date range (bonus) uses /between; otherwise the status filter uses /by-status or /all.
  const { data, loading, error, reload } = useLoad(() => {
    if (range) return getPlantingCyclesBetween(range.from, range.to)
    return status ? getPlantingCyclesByStatus(status) : getAllPlantingCycles()
  }, [status, range])

  const rows = useMemo(() => {
    const list = (data || []).filter((c) => !range || !status || c.status === status)
    return [...list].sort((a, b) => (a.plantingDate < b.plantingDate ? 1 : -1))
  }, [data, range, status])

  function showRange(e) {
    e.preventDefault()
    if (!from || !to) return setRangeError('Choose both a From and a To date.')
    if (from > to) return setRangeError('The From date must not be after the To date.')
    setRangeError('')
    setRange({ from, to })
  }
  function clearRange() {
    setFrom('')
    setTo('')
    setRange(null)
    setRangeError('')
  }

  const changeStatus = (c, next) => attempt(changePlantingCycleStatus(c.id, next), { onOk: reload })
  async function remove(c) {
    if (!window.confirm(`Delete the planting cycle of ${c.plantingDate}?`)) return
    await attempt(deletePlantingCycle(c.id), { onOk: reload })
  }
  function cancelDay(e) {
    e.preventDefault()
    if (!window.confirm('Mark this grower’s cycles on that date as FAILED? Harvested cycles are not changed.')) return
    attempt(cancelGrowerDay(cancel.growerId, cancel.date), { onOk: reload })
  }

  return (
    <>
      <PageHeader
        kicker="Production"
        title="Planting cycles"
        actions={<Link className="btn" to="/planting-cycles/new"><Icon name="plus" size={18} /> New planting cycle</Link>}
      >
        A cycle moves from planned to growing and ends harvested or failed. Harvested and failed cycles are final.
      </PageHeader>
      <div className="wrap page-body">
        <Notice notice={notice} onDismiss={clear} />
        <section className="card" aria-labelledby="cycles-title">
          <div className="filters">
            <div className="field">
              <label htmlFor="status-filter">Status</label>
              <select id="status-filter" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <form className="range" onSubmit={showRange} noValidate>
              <div className="field">
                <label htmlFor="from-date">From</label>
                <input id="from-date" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="to-date">To</label>
                <input id="to-date" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              <button type="submit" className="btn">Show</button>
              {range && <button type="button" className="btn btn-outline" onClick={clearRange}>Clear dates</button>}
            </form>
          </div>
          {rangeError && <p className="error-text" role="alert">{rangeError}</p>}
          <h2 id="cycles-title" className="list-title">
            {range ? `Planting cycles from ${range.from} to ${range.to}` : 'Planting cycles'}
            {status && ` · ${status}`}
            <span className="count">{rows.length}</span>
          </h2>
          <DataState
            loading={loading}
            error={error}
            hasData={!!data}
            onRetry={reload}
            empty={rows.length === 0}
            emptyText="No planting cycles match. Change the filter or plan a new cycle."
          >
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Planting date</th>
                    <th scope="col">Crop batch</th>
                    <th scope="col">Grower</th>
                    <th scope="col" className="num">Trays</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id}>
                      <td data-label="Planting date" className="strong"><Link to={`/planting-cycles/${c.id}`}>{c.plantingDate}</Link></td>
                      <td data-label="Crop batch">{c.cropBatch ? `${c.cropBatch.cropName} · ${c.cropBatch.batchCode}` : '-'}</td>
                      <td data-label="Grower">{c.grower ? `${c.grower.firstName} ${c.grower.lastName}` : '-'}</td>
                      <td data-label="Trays" className="num">{c.trays}</td>
                      <td data-label="Status"><StatusBadge status={c.status} /></td>
                      <td className="actions">
                        <StatusActions status={c.status} disabled={busy} onChange={(next) => changeStatus(c, next)} />
                        {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete the cycle of ${c.plantingDate}`} onClick={() => remove(c)}>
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

        {isAdmin && <details className="card disclosure">
          <summary>A grower is absent? Mark one day as failed</summary>
          <form className="inline-row" onSubmit={cancelDay}>
            <div className="field">
              <label htmlFor="cd-grower">Grower</label>
              <select id="cd-grower" required value={cancel.growerId} onChange={(e) => setCancel((v) => ({ ...v, growerId: e.target.value }))}>
                <option value="">Choose a grower…</option>
                {(growers.data || []).map((g) => <option key={g.id} value={g.id}>{g.firstName} {g.lastName}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="cd-date">Date</label>
              <input id="cd-date" type="date" required value={cancel.date} onChange={(e) => setCancel((v) => ({ ...v, date: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-danger" disabled={busy || !cancel.growerId || !cancel.date}>Mark cycles failed</button>
          </form>
        </details>}
      </div>
    </>
  )
}
