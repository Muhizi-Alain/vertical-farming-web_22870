import api from '../api/api'

export const getAllPlantingCycles = () => api.get('/planting-cycles/all')
export const getPlantingCycle = (id) => api.get(`/planting-cycles/${id}`)
export const getPlantingCyclesByStatus = (status) => api.get('/planting-cycles/by-status', { params: { status } })
export const getPlantingCyclesBetween = (start, end) => api.get('/planting-cycles/between', { params: { start, end } })
export const getPlantingCycleStats = () => api.get('/planting-cycles/stats/by-status')
export const createPlantingCycle = (data) => api.post('/planting-cycles/save', data)
export const updatePlantingCycle = (id, data) => api.put(`/planting-cycles/update/${id}`, data)
export const deletePlantingCycle = (id) => api.delete(`/planting-cycles/delete/${id}`)
export const changePlantingCycleStatus = (id, status) =>
  api.patch(`/planting-cycles/${id}/status`, null, { params: { status } })
export const cancelGrowerDay = (growerId, date) =>
  api.patch('/planting-cycles/cancel-day', null, { params: { growerId, date } })
