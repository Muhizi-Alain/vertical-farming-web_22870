import api from '../api/api'

export const createHarvestRecord = (plantingCycleId, data) =>
  api.post('/harvest-records/save', data, { params: { plantingCycleId } })
export const getHarvestRecordsOfBatch = (batchCode) => api.get(`/harvest-records/crop-batch/${encodeURIComponent(batchCode)}`)
export const deleteHarvestRecord = (id) => api.delete(`/harvest-records/delete/${id}`)

export const getAllHarvestRecords = () => api.get('/harvest-records/all')
