import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DataState from '../components/DataState'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import useLoad from '../hooks/useLoad'
import useNotice from '../hooks/useNotice'
import { deleteHarvestRecord, getHarvestRecordsOfBatch } from '../services/harvestRecordService'

export default function CropBatchHistoryPage() {
  const { isAdmin } = useAuth()
  const { batchCode } = useParams()
  const { data, loading, error, reload } = useLoad(() => getHarvestRecordsOfBatch(batchCode), [batchCode])
  const { notice, attempt, clear } = useNotice()
  const rows = data || []
  const total = rows.reduce((sum, r) => sum + (r.kilograms || 0), 0)

  async function remove(r) {
    if (!window.confirm(`Delete the harvest record of ${r.recordedDate}?`)) return
    await attempt(deleteHarvestRecord(r.id), { onOk: reload })
  }

  return (
    <>
      <PageHeader kicker="Harvest history" title={batchCode}>
        Every harvest record written for this crop batch, newest first.
      </PageHeader>
      <div className="wrap page-body">
        <p><Link to="/crop-batches" className="back-link"><Icon name="back" size={18} /> Back to crop batches</Link></p>
        <Notice notice={notice} onDismiss={clear} />
        <section className="card" aria-labelledby="history-title">
          <div className="card-head">
            <h2 id="history-title">Harvest records</h2>
            {rows.length > 0 && <p className="muted">{rows.length} records · {total} kg in total</p>}
          </div>
          <DataState loading={loading} error={error} hasData={!!data} onRetry={reload} empty={rows.length === 0} emptyText="No harvest record yet">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Recorded</th>
                    <th scope="col">Quality grade</th>
                    <th scope="col">Notes</th>
                    <th scope="col" className="num">Kilograms</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td data-label="Recorded" className="strong">{r.recordedDate}</td>
                      <td data-label="Quality grade">{r.qualityGrade}</td>
                      <td data-label="Notes">{r.notes || '-'}</td>
                      <td data-label="Kilograms" className="num">{r.kilograms}</td>
                      <td className="actions">
                        {isAdmin && (
<button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete the harvest record of ${r.recordedDate}`} onClick={() => remove(r)}>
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
    </>
  )
}
