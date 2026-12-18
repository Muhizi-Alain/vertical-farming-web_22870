import { useCallback, useState } from 'react'
import { readError } from '../api/api'

// keeps the message of the server: green if it worked, red if it was refused
export default function useNotice(initial = null) {
  const [notice, setNotice] = useState(initial)
  const [busy, setBusy] = useState(false)

  const clear = useCallback(() => setNotice(null), [])

  // attempt(promise, { success, onOk }) gives true when the server accepted it
  const attempt = useCallback(async (promise, { success = 'Done.', onOk } = {}) => {
    setBusy(true)
    try {
      const response = await promise
      const text = typeof response.data === 'string' && response.data.trim() !== '' ? response.data : success
      setNotice({ type: 'success', text })
      if (onOk) {
        await onOk(response)
      }
      return true
    } catch (error) {
      setNotice({ type: 'error', text: readError(error) })
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  const fail = useCallback((text) => setNotice({ type: 'error', text }), [])

  return { notice, busy, attempt, clear, fail }
}
