import api from '../api/api'

export const getAllGrowers = () => api.get('/growers/all')
export const getGrower = (id) => api.get(`/growers/${id}`)
export const createGrower = (data) => api.post('/growers/save', data)
export const updateGrower = (id, data) => api.put(`/growers/update/${id}`, data)
export const deleteGrower = (id) => api.delete(`/growers/delete/${id}`)
export const addCropFamilyToGrower = (growerId, familyId) => api.put(`/growers/${growerId}/crop-families/${familyId}`)
export const changeGrowerTower = (growerId, towerNumber) =>
  api.patch(`/growers/${growerId}/grow-tower`, null, { params: { towerNumber } })
