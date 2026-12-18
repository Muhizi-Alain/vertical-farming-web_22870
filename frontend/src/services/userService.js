import api from '../api/api'

export const getAllUsers = () => api.get('/users/all')
export const changeUserRole = (id, role) => api.patch(`/users/${id}/role`, null, { params: { role } })
