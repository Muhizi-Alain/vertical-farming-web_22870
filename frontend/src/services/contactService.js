import api from '../api/api'

export const sendContactMessage = (body) => api.post('/contact', body)
export const getContactMessages = () => api.get('/contact')
export const setMessageHandled = (id, handled) => api.patch(`/contact/${id}/handled`, { handled })
export const deleteContactMessage = (id) => api.delete(`/contact/${id}`)
