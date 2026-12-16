import api from '../api/api'

export const getAllCropFamilies = () => api.get('/crop-families/all')
export const getUnusedCropFamilies = () => api.get('/crop-families/unused')
export const createCropFamily = (data) => api.post('/crop-families/save', data)
export const updateCropFamily = (id, data) => api.put(`/crop-families/update/${id}`, data)
export const deleteCropFamily = (id) => api.delete(`/crop-families/delete/${id}`)
