import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { getCropBatchesOfGrower } from '../services/cropBatchService'
import { getAllCropFamilies } from '../services/cropFamilyService'
import { addCropFamilyToGrower, changeGrowerTower, getGrower } from '../services/growerService'
import { getFreeGrowTowers } from '../services/growTowerService'

export default function GrowerDetailPage() {
  const { id } = useParams()
  const { isAdmin } = useAuth()
  const grower = useLoad(() => getGrower(id), [id])
  const batches = useLoad(() => getCropBatchesOfGrower(id), [id])
  const families = useLoad(getAllCropFamilies)
  const towers = useLoad(getFreeGrowTowers)
  const { notice, busy, attempt, clear } = useNotice()
  const [familyId, setFamilyId] = useState('')
  const [towerNumber, setTowerNumber] = useState('')

  function refresh() {
    grower.reload()
    towers.reload()
  }

  const g = grower.data
  const held = new Set((g?.cropFamilies || []).map((c) => c.id))
  const addable = (families.data || []).filter((f) => !held.has(f.id))

  function addFamily(e) {
    e.preventDefault()
    if (!familyId) return
    attempt(addCropFamilyToGrower(id, familyId), { onOk: () => { setFamilyId(''); refresh() } })
  }
  function moveTower(e) {
    e.preventDefault()
    if (!towerNumber) return
    attempt(changeGrowerTower(id, Number(towerNumber)), { onOk: () => { setTowerNumber(''); refresh() } })
  }

  return (
    <>
      <PageHeader kicker="Grower" title={g ? `${g.firstName} ${g.lastName}` : 'Grower'}>
        {g ? `Phone ${g.phone}` : 'Loading the grower…'}
      </PageHeader>
      <div className="wrap page-body">
        <p><Link to="/growers" className="back-link"><Icon name="back" size={18} /> Back to growers</Link></p>
        <Notice notice={notice} onDismiss={clear} />
        <DataState loading={grower.loading} error={grower.error} hasData={!!g} onRetry={grower.reload} empty={!g} emptyText="This grower could not be found.">
          {g && (
            <>
              <div className="grid-2">
                <section className="card" aria-labelledby="g-tower">
                  <h2 id="g-tower">Grow tower</h2>
                  <p className="big">{g.growTower ? `Tower ${g.growTower.towerNumber}` : 'No grow tower'}</p>
                  {g.growTower && <p className="muted">{g.growTower.name}</p>}
                  {isAdmin && <form className="inline-form" onSubmit={moveTower}>
                    <label htmlFor="tower-select">Move to a free grow tower</label>
                    <div className="inline-row">
                      <select id="tower-select" value={towerNumber} onChange={(e) => setTowerNumber(e.target.value)} disabled={!(towers.data || []).length}>
                        <option value="">{(towers.data || []).length ? 'Choose a free grow tower…' : 'No free grow towers'}</option>
                        {(towers.data || []).map((t) => (
                          <option key={t.id} value={t.towerNumber}>Tower {t.towerNumber} · {t.name}</option>
                        ))}
                      </select>
                      <button type="submit" className="btn" disabled={busy || !towerNumber}>Change grow tower</button>
                    </div>
                  </form>}
                </section>

                <section className="card" aria-labelledby="g-fam">
                  <h2 id="g-fam">Crop families</h2>
                  {g.cropFamilies?.length ? (
                    <ul className="chips">{g.cropFamilies.map((c) => <li className="chip" key={c.id}>{c.name}</li>)}</ul>
                  ) : <p className="muted">No crop families yet.</p>}
                  {isAdmin && <form className="inline-form" onSubmit={addFamily}>
                    <label htmlFor="family-select">Give a crop family</label>
                    <div className="inline-row">
                      <select id="family-select" value={familyId} onChange={(e) => setFamilyId(e.target.value)} disabled={addable.length === 0}>
                        <option value="">{addable.length ? 'Choose a crop family…' : 'Holds every crop family'}</option>
                        {addable.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>
                      <button type="submit" className="btn" disabled={busy || !familyId}>Add crop family</button>
                    </div>
                  </form>}
                </section>
              </div>

              <section className="card" aria-labelledby="g-batches">
                <h2 id="g-batches">Crop batches of this grower</h2>
                <DataState loading={batches.loading} error={batches.error} hasData={!!batches.data} onRetry={batches.reload} empty={(batches.data || []).length === 0} emptyText="This grower has no planting cycles yet, so no crop batches.">
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th scope="col">Batch code</th><th scope="col">Crop</th><th scope="col">Variety</th><th scope="col">Supplier</th></tr></thead>
                      <tbody>
                        {(batches.data || []).map((b) => (
                          <tr key={b.id}>
                            <td data-label="Batch code" className="strong mono">{b.batchCode}</td>
                            <td data-label="Crop">{b.cropName}</td>
                            <td data-label="Variety">{b.variety}</td>
                            <td data-label="Supplier">{b.supplier}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </DataState>
              </section>
            </>
          )}
        </DataState>
      </div>
    </>
  )
}
