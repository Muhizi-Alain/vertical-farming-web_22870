import { useCallback, useEffect, useState } from 'react'
import { readError } from '../api/api'

// Loads data when the page opens (and when deps change). Exposes loading and
// error states so every screen can show them, plus reload() after a change.
export default function useLoad(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true, error: '' }))
    fetcher()
      .then((response) => alive && setState({ data: response.data, loading: false, error: '' }))
      .catch((error) => alive && setState({ data: null, loading: false, error: readError(error) }))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { ...state, reload }
}
