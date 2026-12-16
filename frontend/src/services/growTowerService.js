import api from '../api/api'

export const getAllGrowTowers = () => api.get('/grow-towers/all')
export const getFreeGrowTowers = () => api.get('/grow-towers/free')
export const createGrowTower = (data) => api.post('/grow-towers/save', data)
export const updateGrowTower = (id, data) => api.put(`/grow-towers/update/${id}`, data)
export const deleteGrowTower = (id) => api.delete(`/grow-towers/delete/${id}`)
