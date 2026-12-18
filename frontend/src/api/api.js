import axios from 'axios'

// the only file that knows the backend address. Vite sends /api to Spring Boot
// (see vite.config.js)
const api = axios.create({ baseURL: '/api' })

// turns an axios error into a sentence to show the user
// our backend sends plain text messages, but Spring errors are JSON, so we read the message from them
export function readError(error) {
  if (error.response) {
    const { data, status } = error.response
    if (typeof data === 'string' && data.trim() !== '') {
      return data
    }
    // when Spring Boot is off, the proxy gives an empty 5xx answer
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
