import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import useLoad from '../hooks/useLoad'
import { getAllCropBatches } from '../services/cropBatchService'
import { getUnusedCropFamilies } from '../services/cropFamilyService'
import { getDashboardSummary } from '../services/dashboardService'
import { getAllGrowers } from '../services/growerService'
import { getFreeGrowTowers } from '../services/growTowerService'
import { getPlantingCycleStats } from '../services/plantingCycleService'

const STATUSES = ['PLANNED', 'GROWING', 'HARVESTED', 'FAILED']

function Num({ value, loading, label }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{loading ? '…' : value ?? '–'}</dd>
    </div>
  )
}

// One route, two views: the numbers a grower needs for production, plus the setup and
// management view for administrators. The server decides what each account may call.
export default function DashboardHomePage() {
  const { user, isAdmin } = useAuth()
  const stats = useLoad(getPlantingCycleStats)
  const summary = useLoad(getDashboardSummary)
  const batches = useLoad(getAllCropBatches)
  const growers = useLoad(getAllGrowers)
  const free = useLoad(getFreeGrowTowers)
  const unused = useLoad(getUnusedCropFamilies)

  const counts = Object.fromEntries((stats.data || []).map(([s, n]) => [s, n]))
  const failed = [stats, summary, batches, growers, free, unused].find((l) => l.error)

  return (
    <>
      <PageHeader
        kicker={isAdmin ? 'Administrator dashboard' : 'Grower dashboard'}
        title={`Welcome, ${user.fullName.split(' ')[0]}`}
        actions={<Link className="btn btn-lime" to="/planting-cycles/new"><Icon name="plus" size={18} /> New planting cycle</Link>}
      >
        {isAdmin ? 'Everything on the farm, and the controls to manage it.' : 'Your production work: planting cycles and harvests.'}
      </PageHeader>
      <div className="wrap page-body">
        {failed && <p className="state state-error" role="alert">Some figures could not load: {failed.error}</p>}

        <section className="card" aria-labelledby="prod-title">
          <h2 id="prod-title">Production</h2>
          <dl className="stats stats-4">
            <Num label="Cycles dated today" value={summary.data?.cyclesToday} loading={summary.loading} />
            <Num label="Planned" value={counts.PLANNED ?? 0} loading={stats.loading} />
            <Num label="Growing" value={counts.GROWING ?? 0} loading={stats.loading} />
            <Num label="Harvest records" value={summary.data?.harvestRecords} loading={summary.loading} />
          </dl>
          <div className="status-line">
            <span className="status-line-title">Planting cycles by status</span>
            {STATUSES.map((s) => (
              <span key={s} className="status-count"><StatusBadge status={s} /><strong>{stats.loading ? '…' : counts[s] ?? 0}</strong></span>
            ))}
          </div>
          <div className="btn-row after-form">
            <Link className="btn" to="/planting-cycles">Planting cycles</Link>
            <Link className="btn btn-outline" to="/harvest-records">Harvest records</Link>
          </div>
        </section>

        {isAdmin ? (
          <>
            <section className="card" aria-labelledby="farm-title">
              <h2 id="farm-title">The farm</h2>
              <dl className="stats stats-4">
                <Num label="Crop batches" value={batches.data?.length} loading={batches.loading} />
                <Num label="Growers" value={growers.data?.length} loading={growers.loading} />
                <Num label="Free grow towers" value={free.data?.length} loading={free.loading} />
                <Num label="Unused crop families" value={unused.data?.length} loading={unused.loading} />
              </dl>
            </section>
            <div className="grid-2">
              <section className="card">
                <h2>Free grow towers</h2>
                {free.loading ? <p className="muted">Loading…</p> : free.data?.length ? (
                  <ul className="chips">{free.data.map((t) => <li className="chip" key={t.id}>Tower {t.towerNumber} · {t.name}</li>)}</ul>
                ) : <p className="muted">Every grow tower has a grower.</p>}
                <p className="after-form"><Link to="/grow-towers">Manage grow towers <Icon name="arrow" size={16} /></Link></p>
              </section>
              <section className="card">
                <h2>Crop families no grower holds</h2>
                {unused.loading ? <p className="muted">Loading…</p> : unused.data?.length ? (
                  <ul className="chips">{unused.data.map((f) => <li className="chip" key={f.id}>{f.name}</li>)}</ul>
                ) : <p className="muted">Every crop family is held by a grower.</p>}
                <p className="after-form"><Link to="/crop-families">Manage crop families <Icon name="arrow" size={16} /></Link></p>
              </section>
            </div>
            <section className="card" aria-labelledby="manage-title">
              <h2 id="manage-title">Manage</h2>
              <ul className="link-list">
                <li><Link to="/crop-batches"><span>Crop batches</span><Icon name="arrow" size={16} /></Link></li>
                <li><Link to="/growers"><span>Growers</span><Icon name="arrow" size={16} /></Link></li>
                <li><Link to="/crop-families"><span>Crop families</span><Icon name="arrow" size={16} /></Link></li>
                <li><Link to="/grow-towers"><span>Grow towers</span><Icon name="arrow" size={16} /></Link></li>
              </ul>
            </section>
          </>
        ) : (
          <section className="card" aria-labelledby="ref-title">
            <h2 id="ref-title">Farm reference (view only)</h2>
            <p className="muted">Look up the records your cycles refer to.</p>
            <ul className="link-list">
              <li><Link to="/crop-batches"><span>Crop batches</span><Icon name="arrow" size={16} /></Link></li>
              <li><Link to="/growers"><span>Growers and their grow towers</span><Icon name="arrow" size={16} /></Link></li>
              <li><Link to="/crop-families"><span>Crop families</span><Icon name="arrow" size={16} /></Link></li>
              <li><Link to="/grow-towers"><span>Grow towers</span><Icon name="arrow" size={16} /></Link></li>
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
