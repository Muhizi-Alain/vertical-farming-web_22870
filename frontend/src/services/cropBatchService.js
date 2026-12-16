import api from '../api/api'

export const getAllCropBatches = () => api.get('/crop-batches/all')
export const searchCropBatches = (cropName) => api.get('/crop-batches/by-crop-name', { params: { cropName } })
export const getCropBatchesOfGrower = (growerId) => api.get(`/crop-batches/of-grower/${growerId}`)
export const createCropBatch = (data) => api.post('/crop-batches/save', data)
export const updateCropBatch = (id, data) => api.put(`/crop-batches/update/${id}`, data)
export const deleteCropBatch = (id) => api.delete(`/crop-batches/delete/${id}`)
