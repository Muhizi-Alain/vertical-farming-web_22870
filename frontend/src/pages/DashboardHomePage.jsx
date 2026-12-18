import { useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DonutChart from '../components/charts/DonutChart'
import LineChart from '../components/charts/LineChart'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import InfoTip from '../components/InfoTip'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import useLoad from '../hooks/useLoad'
import { getAllCropBatches } from '../services/cropBatchService'
import { getUnusedCropFamilies } from '../services/cropFamilyService'
import { getDashboardSummary } from '../services/dashboardService'
import { getAllGrowers } from '../services/growerService'
import { getAllGrowTowers, getFreeGrowTowers } from '../services/growTowerService'
import { getAllHarvestRecords } from '../services/harvestRecordService'
import { getAllPlantingCycles, getPlantingCycleStats } from '../services/plantingCycleService'

const STATUSES = ['PLANNED', 'GROWING', 'HARVESTED', 'FAILED']
const COLORS = { PLANNED: 'var(--chart-planned)', GROWING: 'var(--chart-growing)', HARVESTED: 'var(--chart-harvested)', FAILED: 'var(--chart-failed)' }
const number = new Intl.NumberFormat('en')
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const short = (n) => (n >= 100000 ? compact.format(n) : number.format(n))
const gradeLabel = (g) => (/^grade/i.test(g) ? g : `Grade ${g}`)

// dates come as "YYYY-MM-DD", we cut them in parts so time zones do not change the day
const pad = (n) => String(n).padStart(2, '0')
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parts = (s) => s.split('-').map(Number)
const monthName = (m) => new Date(2000, m - 1, 1).toLocaleDateString('en', { month: 'short' })

function buildSeries(records, period) {
  const today = new Date()
  const byDay = period === '30'
  const sums = new Map()
  records.forEach((r) => {
    const key = byDay ? r.recordedDate : r.recordedDate.slice(0, 7)
    sums.set(key, (sums.get(key) || 0) + (r.kilograms || 0))
  })
  if (sums.size === 0) return []
  let start
  if (period === 'all') {
    const [y, m, d] = parts([...sums.keys()].sort()[0].padEnd(10, '-01'))
    start = new Date(y, m - 1, d)
  } else {
    start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - Number(period) + (byDay ? 1 : 0))
  }
  const out = []
  const cursor = byDay ? new Date(start) : new Date(start.getFullYear(), start.getMonth(), 1)
  const end = byDay ? today : new Date(today.getFullYear(), today.getMonth(), 1)
  while (cursor <= end && out.length < 400) {
    const key = byDay ? iso(cursor) : `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}`
    out.push({
      label: byDay ? `${cursor.getDate()} ${monthName(cursor.getMonth() + 1)}` : `${monthName(cursor.getMonth() + 1)} ${cursor.getFullYear()}`,
      value: sums.get(key) || 0,
    })
    if (byDay) cursor.setDate(cursor.getDate() + 1)
    else cursor.setMonth(cursor.getMonth() + 1)
  }
  return out
}

function Kpi({ title, tip, icon, value, fullValue, unit, loading, foot, to, footLabel }) {
  return (
    <article className="kpi">
      <header>
        <h3>{title}<InfoTip label={title}>{tip}</InfoTip></h3>
        <span className="kpi-icon" aria-hidden="true"><Icon name={icon} size={20} /></span>
      </header>
      <p className="kpi-value" title={fullValue}>{loading ? '…' : value}{unit && !loading && <span className="kpi-unit"> {unit}</span>}</p>
      <Link to={to} className="kpi-foot">
        {foot}
        <span className={foot ? 'kpi-go' : 'kpi-go kpi-go-plain'}>{footLabel}<span className="sr-only"> {title}</span></span>
        <Icon name="arrow" size={16} />
      </Link>
    </article>
  )
}

// one page, two views: production numbers for everyone, plus farm numbers for the admin
// the server decides what each account can call, here we only choose what to show
export default function DashboardHomePage() {
  const { user, isAdmin } = useAuth()
  const { period } = useOutletContext()
  const adminOnly = (fn) => (isAdmin ? fn : () => Promise.resolve({ data: null }))

  const stats = useLoad(getPlantingCycleStats)
  const summary = useLoad(getDashboardSummary)
  const cycles = useLoad(getAllPlantingCycles)
  const records = useLoad(getAllHarvestRecords)
  const batches = useLoad(adminOnly(getAllCropBatches), [isAdmin])
  const growers = useLoad(adminOnly(getAllGrowers), [isAdmin])
  const free = useLoad(adminOnly(getFreeGrowTowers), [isAdmin])
  const towers = useLoad(adminOnly(getAllGrowTowers), [isAdmin])
  const unused = useLoad(adminOnly(getUnusedCropFamilies), [isAdmin])

  const counts = Object.fromEntries((stats.data || []).map(([s, n]) => [s, n]))
  const totalCycles = STATUSES.reduce((s, k) => s + (counts[k] || 0), 0)
  const failed = [stats, summary, cycles, records, batches, growers, free, towers, unused].find((l) => l.error)

  const periodLabel = { all: 'All time', 365: 'Last 12 months', 90: 'Last 90 days', 30: 'Last 30 days' }[period]
  const inPeriod = useMemo(() => {
    const all = records.data || []
    if (period === 'all') return all
    const d = new Date()
    d.setDate(d.getDate() - Number(period))
    const from = iso(d)
    return all.filter((r) => r.recordedDate >= from)
  }, [records.data, period])

  const series = useMemo(() => buildSeries(inPeriod, period), [inPeriod, period])
  const totalKg = inPeriod.reduce((s, r) => s + (r.kilograms || 0), 0)

  // month on month change, only when last month has data
  const monthKg = useMemo(() => {
    const now = new Date()
    const cur = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prev = `${prevDate.getFullYear()}-${pad(prevDate.getMonth() + 1)}`
    const sum = (k) => (records.data || []).filter((r) => r.recordedDate.startsWith(k)).reduce((s, r) => s + (r.kilograms || 0), 0)
    return { cur: sum(cur), prev: sum(prev) }
  }, [records.data])
  const diff = monthKg.cur - monthKg.prev
  const kgFoot = records.data
    ? monthKg.prev > 0
      ? <span className={`delta ${diff >= 0 ? 'delta-up' : 'delta-down'}`}>{diff >= 0 ? '+' : '−'}{number.format(Math.abs(diff))} kg</span>
      : <span className="delta">{number.format(monthKg.cur)} kg this month</span>
    : null

  const grades = useMemo(() => {
    const m = new Map()
    inPeriod.forEach((r) => m.set(r.qualityGrade || 'Not graded', (m.get(r.qualityGrade || 'Not graded') || 0) + (r.kilograms || 0)))
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [inPeriod])

  const recent = useMemo(() => [...(cycles.data || [])].sort((a, b) => b.plantingDate.localeCompare(a.plantingDate)).slice(0, 5), [cycles.data])
  const towersInUse = towers.data && free.data ? towers.data.length - free.data.length : null

  return (
    <>
      <PageHeader kicker={isAdmin ? 'Administrator dashboard' : 'Grower dashboard'} title={`Welcome, ${user.fullName.split(' ')[0]}`}>
        {isAdmin ? 'Everything on the farm, and the controls to manage it.' : 'Your production work: planting cycles and harvests.'}
      </PageHeader>
      <div className="wrap page-body">
        {failed && <p className="state state-error" role="alert">Some figures could not load: {failed.error}</p>}

        <section aria-label="Production figures" className="kpi-grid">
          <Kpi title="Active cycles" tip="Planting cycles that are planned or growing right now." icon="calendar" loading={stats.loading}
            value={(counts.PLANNED || 0) + (counts.GROWING || 0)} to="/planting-cycles"
            foot={<span className="delta">{counts.PLANNED || 0} planned · {counts.GROWING || 0} growing</span>} footLabel="View" />
          <Kpi title="Harvested cycles" tip="Planting cycles that ended as harvested." icon="basket" loading={stats.loading}
            value={counts.HARVESTED || 0} to="/planting-cycles" foot={<span className="delta">{counts.FAILED || 0} failed</span>} footLabel="View" />
          <Kpi title="Harvest records" tip="Records written after a harvest, each with kilograms and a quality grade." icon="layers" loading={summary.loading}
            value={summary.data?.harvestRecords ?? '–'} to="/harvest-records" foot={<span className="delta">{summary.data?.cyclesToday ?? 0} cycles dated today</span>} footLabel="View" />
          <Kpi title="Kilograms harvested" tip={`Total weight in harvest records. Period: ${periodLabel}. Change it above.`} icon="scale" loading={records.loading}
            value={short(totalKg)} fullValue={`${number.format(totalKg)} kg`} unit="kg" to="/harvest-records" foot={kgFoot} footLabel="View" />
        </section>

        {isAdmin && (
          <section aria-label="Farm setup figures" className="kpi-grid kpi-grid-small">
            <Kpi title="Crop batches" tip="Batches of seed or seedlings, each with a unique batch code." icon="box" loading={batches.loading} value={batches.data?.length ?? '–'} to="/crop-batches" footLabel="Manage" />
            <Kpi title="Growers" tip="People on the farm who run planting cycles." icon="users" loading={growers.loading} value={growers.data?.length ?? '–'} to="/growers" footLabel="Manage" />
            <Kpi title="Free grow towers" tip="Towers that no grower has been assigned to." icon="tower" loading={free.loading} value={free.data?.length ?? '–'} to="/grow-towers" footLabel="Manage" />
            <Kpi title="Unused crop families" tip="Crop families that no grower is skilled in yet." icon="leaf" loading={unused.loading} value={unused.data?.length ?? '–'} to="/crop-families" footLabel="Manage" />
          </section>
        )}

        <div className="chart-row">
          <section className="card chart-card" aria-labelledby="line-title">
            <header className="card-head">
              <h2 id="line-title">Harvest weight over time <InfoTip label="harvest weight">Kilograms from harvest records, added up per {period === '30' ? 'day' : 'month'}. Period: {periodLabel}.</InfoTip></h2>
              <span className="muted">{periodLabel}</span>
            </header>
            <DataState loading={records.loading} error={records.error} hasData={!!records.data} onRetry={records.reload} empty={records.data && series.length === 0} emptyText="No harvest records in this period yet.">
              <LineChart points={series} unit="kg" label={`Harvest weight in kilograms, ${periodLabel}`} />
              <details className="as-table">
                <summary>View as table</summary>
                <table className="table">
                  <thead><tr><th scope="col">{period === '30' ? 'Day' : 'Month'}</th><th scope="col" className="num">Kilograms</th></tr></thead>
                  <tbody>{series.map((p) => <tr key={p.label}><td>{p.label}</td><td className="num">{p.value}</td></tr>)}</tbody>
                </table>
              </details>
            </DataState>
          </section>

          <section className="card chart-card" aria-labelledby="donut-title">
            <header className="card-head"><h2 id="donut-title">Planting cycles by status</h2></header>
            <DataState loading={stats.loading} error={stats.error} hasData={!!stats.data}>
              <DonutChart
                segments={STATUSES.map((s) => ({ label: s, value: counts[s] || 0, color: COLORS[s] }))}
                centerValue={totalCycles}
                centerLabel={totalCycles === 1 ? 'cycle' : 'cycles'}
                label={`Planting cycles by status: ${STATUSES.map((s) => `${counts[s] || 0} ${s.toLowerCase()}`).join(', ')}`}
              />
              <ul className="legend">
                {STATUSES.map((s) => (
                  <li key={s}>
                    <span className="swatch" style={{ background: COLORS[s] }} aria-hidden="true" />
                    <StatusBadge status={s} />
                    <strong>{counts[s] || 0}</strong>
                    <span className="muted">{totalCycles ? `${Math.round(((counts[s] || 0) / totalCycles) * 100)}%` : '0%'}</span>
                  </li>
                ))}
              </ul>
            </DataState>
          </section>
        </div>

        <div className="lower-row">
          <section className="card" aria-labelledby="recent-title">
            <header className="card-head">
              <h2 id="recent-title">Recent planting cycles</h2>
              <Link to="/planting-cycles" className="more">View more</Link>
            </header>
            <DataState loading={cycles.loading} error={cycles.error} hasData={!!cycles.data} onRetry={cycles.reload} empty={recent.length === 0} emptyText="No planting cycle has been planned yet.">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th scope="col">Planting date</th><th scope="col">Crop batch</th><th scope="col">Grower</th><th scope="col">Status</th></tr></thead>
                  <tbody>
                    {recent.map((c) => (
                      <tr key={c.id}>
                        <td data-label="Planting date" className="strong"><Link to={`/planting-cycles/${c.id}`}>{c.plantingDate}</Link></td>
                        <td data-label="Crop batch">{c.cropBatch ? `${c.cropBatch.cropName} · ${c.cropBatch.batchCode}` : '-'}</td>
                        <td data-label="Grower">{c.grower ? `${c.grower.firstName} ${c.grower.lastName}` : '-'}</td>
                        <td data-label="Status"><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataState>
          </section>

          <section className="card" aria-labelledby="grade-title">
            <header className="card-head"><h2 id="grade-title">Harvest by quality grade</h2><span className="muted">{periodLabel}</span></header>
            <DataState loading={records.loading} error={records.error} hasData={!!records.data} empty={grades.length === 0} emptyText="No harvest records in this period yet.">
              <ul className="bars">
                {grades.map(([grade, kg]) => {
                  const pct = totalKg ? Math.round((kg / totalKg) * 100) : 0
                  const pctText = kg > 0 && pct === 0 ? '<1%' : `${pct}%`
                  return (
                    <li key={grade}>
                      <div className="bar-label"><span>{gradeLabel(grade)}</span><strong>{pctText}</strong></div>
                      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${gradeLabel(grade)}: ${pct} percent of harvested kilograms`}><span style={{ width: `${Math.max(pct, kg > 0 ? 1 : 0)}%` }} /></div>
                      <span className="muted">{number.format(kg)} kg</span>
                    </li>
                  )
                })}
              </ul>
            </DataState>
            {isAdmin && towersInUse != null && towers.data.length > 0 && (
              <div className="bars bars-extra">
                <div className="bar-label"><span>Grow towers in use</span><strong>{towersInUse} of {towers.data.length}</strong></div>
                <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((towersInUse / towers.data.length) * 100)} aria-label={`${towersInUse} of ${towers.data.length} grow towers have a grower`}><span style={{ width: `${(towersInUse / towers.data.length) * 100}%` }} /></div>
              </div>
            )}
          </section>
        </div>

        {isAdmin ? (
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
