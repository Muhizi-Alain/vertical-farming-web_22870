import api from '../api/api'

export const getCurrentUser = () => api.get('/auth/me')
export const loginRequest = (email, password) => api.post('/auth/login', { email, password })
export const registerRequest = (fullName, email, password) => api.post('/auth/register', { fullName, email, password })
export const logoutRequest = () => api.post('/auth/logout')
