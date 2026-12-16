import axios from 'axios'

// The only file that knows where the backend lives. In development Vite proxies
// /api to Spring Boot (see vite.config.js), so no CORS configuration is needed.
const api = axios.create({ baseURL: '/api' })

// Turns an Axios error into one sentence we can show to the user.
// The backend answers with plain text for business-rule refusals; Spring's own
// 400/500 answers are JSON objects, so we read their message instead.
export function readError(error) {
  if (error.response) {
    const { data, status } = error.response
    if (typeof data === 'string' && data.trim() !== '') {
      return data
    }
    // The dev proxy answers 5xx with an empty body when Spring Boot is not running.
    if (status >= 500 && (data === '' || data == null)) {
      return 'Cannot reach the server. Is Spring Boot running?'
    }
    if (data && typeof data === 'object') {
      if (status === 400) {
        return 'The server could not read that request. Check the values and try again.'
      }
      if (data.message) {
        return data.message
      }
    }
    return `The server answered with status ${status}.`
  }
  return 'Cannot reach the server. Is Spring Boot running?'
}

export default api
